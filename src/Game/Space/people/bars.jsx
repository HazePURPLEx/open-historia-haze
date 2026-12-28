/*! Open Historia — how well somebody up there is known, as a bar © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import "./people.css";

export const up = (text) => text.slice(0, 1).toUpperCase() + text.slice(1), signed = (by) => (by > 0 ? `+${by}` : `−${-by}`);
export const Bar = ({ says, value, kind }) => <span className="oh-aloft-bar" data-kind={kind}><b>{says}</b><i><u style={{ width: `${value}%` }} /></i></span>;
