/*! Open Historia — the Liss' things with their own light, for scripts and tests that run without a browser © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { laidThere, openLaid } from "../../../src/Game/Space/made/street/laid.js";

/** Reads them as street/laid.js does in the page, so that what is drawn of them is solid here too. `laid`: what a world says. */
export const pieces = (laid) => { if (!laid || laidThere()) return; const bytes = gunzipSync(fs.readFileSync(new URL(`../../../public/space-age/made/${laid}`, import.meta.url))); openLaid(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length)); };
