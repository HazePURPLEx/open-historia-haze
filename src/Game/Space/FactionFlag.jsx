/*! Open Historia — the flag of a faction up there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { flagDrawn } from "./flagShapes.js";

// (Its size by itself, where the page of the factions and its styles were never opened: the update notice.)
export function FactionFlag({ one, big = false }) {
  return <svg className="oh-faction-flag" data-big={big ? "" : undefined} viewBox="0 0 44 30" width="44" height="30" aria-hidden="true" dangerouslySetInnerHTML={{ __html: flagDrawn(one) }} />;
}
