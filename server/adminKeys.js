/*! Open Historia — the public halves of the admin's keys © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game takes global rules and locked scenarios from nobody but the holder of the admin key (server/gameRules.js). What stands here only CHECKS a
// signature and can't make one, so it is safe for everybody to read. The secret halves are made in the game on the owner's own computer, are kept there
// under a password, and must never be in this repository, in a client, in a log or in a chat.
//
// Empty until the owner has made the keys (Rules & AI, Global rules, Admin) and has given these two lines. Until then no locked or global rule from
// outside is taken, and none can be saved.
export const ADMIN_KEY = "";
export const SPARE_KEY = "";

// Where the global rules are sent to and fetched from: a small public repository of the owner's, for that one file.
export const RULES_REPOSITORY = "HazePURPLEx/fate-rules"; // i18n-ignore: a repository.
export const RULES_FILE_URL = `https://raw.githubusercontent.com/${RULES_REPOSITORY}/HEAD/rules.json`;
export const RULES_API_URL = `https://api.github.com/repos/${RULES_REPOSITORY}`;
