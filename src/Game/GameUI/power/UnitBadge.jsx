/*! Open Historia — a unit's badge © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map's own (PoliticalMap/unitIcons.js), on the Wars page and where he designs one.
import React from "react";
import { UNIT_ICONS } from "../../PoliticalMap/unitIcons.js";
import "./units.css";

export const UnitBadge = ({ badge }) => <svg viewBox="0 0 512 512" aria-hidden="true"><path d={UNIT_ICONS[badge] || UNIT_ICONS.special} /></svg>;
