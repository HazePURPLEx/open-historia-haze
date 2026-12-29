/*! Open Historia — the public halves of the admin's keys © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game takes global rules and locked scenarios from nobody but the holder of the admin key (server/gameRules.js). What stands here only CHECKS a
// signature and can't make one, so it is safe for everybody to read. The secret halves are made in the game on the owner's own computer, are kept there
// under a password, and must never be in this repository, in a client, in a log or in a chat.
//
// The owner made the keys on 2026-12-29 (Rules & AI, Global rules, Admin) and gave these two lines.
export const ADMIN_KEY = "MCowBQYDK2VwAyEAz0O++Ui37RktkBKet1gqgIMv7/B4csh7EJ26Z2InSqs=";
export const SPARE_KEY = "MCowBQYDK2VwAyEAwxuRvJPyOjtSii+VXzewP9LcDGQImP/kRMs8Pn93V/w=";

// Where the global rules are sent to and fetched from: a small public repository of the owner's, for that one file.
export const RULES_REPOSITORY = "HazePURPLEx/fate-rules"; // i18n-ignore: a repository.
export const RULES_FILE_URL = `https://raw.githubusercontent.com/${RULES_REPOSITORY}/HEAD/rules.json`;
export const RULES_API_URL = `https://api.github.com/repos/${RULES_REPOSITORY}`;
