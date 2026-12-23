/*! Open Historia — whether he lives in a country, on the Power screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useState } from "react";
import { withThe } from "../../../runtime/hisOffice.js";
import { homeCountriesOf } from "../../../runtime/person.js";
import { moveHome } from "../moveHome.js";

export function HomeHere({ world, place, home, player, names }) {
  const [sure, setSure] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  if (place === home) return <article className="ohc-card"><small>Where you live</small><p>You live here.</p></article>;
  if (!homeCountriesOf(world).includes(place)) return null;
  const move = async () => {
    setBusy(true); setError("");
    try { await moveHome(place, player); setSure(false); } catch (caught) { setError(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  return <article className="ohc-card"><small>Where you live</small>
    <p>{home ? <><span>You live in</span> <span data-no-translate>{withThe(names(home))}</span>. <span>It changes when the story moves you, never for a trip.</span></> : "Not chosen yet."}</p>
    <div className="oh-person-press">{sure
      ? <><button type="button" data-strong="" disabled={busy} onClick={move}>{busy ? "Moving…" : "Yes, I live here now"}</button><button type="button" onClick={() => setSure(false)}>Cancel</button></>
      : <button type="button" onClick={() => setSure(true)}>Move here</button>}</div>
    {error && <p role="alert">{error}</p>}
  </article>;
}
