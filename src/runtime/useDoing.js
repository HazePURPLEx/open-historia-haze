/*! Open Historia — what a screen is doing, for the log's freezes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { useLayoutEffect } from "react";
import { doing } from "./freezeLog.js";

/** While this screen is there, a freeze is told as one of `what` (freezeLog.js); "" for nothing. A word from the code, never one from the player's game. */
export const useDoing = (what) => useLayoutEffect(() => (what ? doing(what) : undefined), [what]);
