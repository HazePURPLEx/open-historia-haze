/*! Open Historia — the one set of global and locked rules this server keeps © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import path from "node:path";
import url from "node:url";
import { DATA_DIR } from "./dataDir.js";
import { createGameRules } from "./gameRules.js";

export const gameRules = createGameRules({
  dir: path.join(DATA_DIR, "rules"),
  // The copy that comes with a client, for a player who is never online (docs/admin-rules.md says when to put a new one in).
  shippedFile: path.join(path.dirname(url.fileURLToPath(import.meta.url)), "globalRules.json"),
  // Update checks switched off on the installer's privacy page: nothing is fetched, and the rules already here hold.
  online: () => String(process.env.OH_UPDATE_CHECKS ?? "") !== "0",
});
