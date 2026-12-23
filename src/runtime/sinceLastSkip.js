/*! Open Historia — what he did in the chat since the last time skip, for the next one's news © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He faked tapes of a politician and told his Advisor so. The reply had front pages and a resignation, the vote moved, and six weeks
// of time skips never said a word of it (BUGS.md B-58, his own game, 2026-12-23): a skip was told how the vote stood, and nothing of
// why. What each line in the chat did to a vote or a country is kept with its own words and its day (votes.js, countrySums.js); the
// first skip from that day is told them, as done, to be followed up in the news. No skip after it is: it starts on a later day.
//
// Pure. The rows are marked `chat`, so what a skip itself did on its last day is not told as his.
import { normalizeSums } from "./countrySums.js";
import { formatGameDateReadable } from "./gameDates.js";
import { normalizeVotes } from "./votes.js";

const MOST = 5;
const fold = (value) => String(value ?? "").toLowerCase().trim();
// What he did in the chat on `date`: [{ what, side, secret, as }], one for each thing, the newest last.
export const doneInChat = (world, date) => {
  const pushes = normalizeVotes(world?.votes).flatMap((vote) => vote.pushes).filter((push) => push.chat && push.date === date && push.what)
    .map(({ what, side, secret, as }) => ({ what, side, secret: secret === true, as: as || "" }));
  const moves = normalizeSums(world?.countrySums).flatMap((entry) => entry.log).filter((row) => row.chat && row.date === date && row.what).map(({ what }) => ({ what, side: "", secret: false, as: "" }));
  return [...pushes, ...moves].filter((row, at, all) => all.findIndex((one) => fold(one.what) === fold(row.what)) === at).slice(-MOST);
};
// i18n-ignore: model instructions, for a skip.
export const sinceLastSkipBlock = (world, { date = "" } = {}) => {
  const rows = doneInChat(world, date);
  return rows.length ? [
    `[What he did on ${formatGameDateReadable(date) || date}, already done] Follow each up in this period's events: the news of it, who it hits, what they do next. Never do it again; one his Actions tell too is told once.`,
    ...rows.map((row) => `- ${row.what}${row.side ? `, for ${row.side}` : ""}${row.secret ? " (nobody knows it was him)" : row.as ? ` (as ${row.as})` : ""}`),
  ].join("\n") : "";
};
