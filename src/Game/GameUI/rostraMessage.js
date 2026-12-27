/*! Open Historia — a direct message on Rostra, answered © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one way the Rostra panel (social.jsx) reaches the AI besides an empty
// feed's Refresh (rostraRefresh.jsx): the player sends a direct message, and
// the person answers straight away, in ONE request made because the player
// pressed Send (AI/gameplay.js answerRostraMessage). Nothing here asks by itself.
import { answerRostraMessage as ask } from "../AI/gameplayLazy.js";
import { whileAnswering } from "./phoneAnswering.js";

export const answerRostraMessage = (what) => whileAnswering(`rostra:${what?.person?.author}`, () => ask(what));
