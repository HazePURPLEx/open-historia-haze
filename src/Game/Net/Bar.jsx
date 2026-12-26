/*! Open Historia — how far along, or how full, on the Net's cards © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";

// `share`: 0 to 1.
export const Bar = ({ share }) => <span className="oh-flat-bar" aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(1, share)) * 100}%` }} /></span>;
