/*! Open Historia — a country on the Net, and breaking into it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";

export function CountryPart({ country, names, onClose }) {
  return <>
    <button type="button" className="oh-flat-close" onClick={onClose} aria-label="Back to your network">✕</button>
    <h2 data-no-translate>{names(country)}</h2>
  </>;
}
