/*! Open Historia — the one way to get anywhere: the same line and the same buttons on every place's card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's yes, 28 December 2026, 19:41: zoom in, press a place, go there, on the Earth's maps, in Space and on foot. First stands when he would be there, or that he is; then up
// to three presses, always in this order: Go there (he travels), Fly there (he steers his own ship), Walk here (on foot, where he is). One that can't be is not shown.
import React from "react";
import "./getting.css";

export const STAYS = [["7", "A week"], ["30", "A month"], ["open", "Until I say"], ["lives", "I live there now"]];
export const Stay = ({ value, onChange, busy = false }) => <div className="oh-space-ways" role="group" aria-label="How long">{STAYS.map(([key, label]) => <button type="button" key={key} disabled={busy} aria-pressed={value === key} onClick={() => onChange(key)}><b>{label}</b></button>)}</div>;

// `line`: [what, when]; `ways`: [{ key, label, press }], the first in gold; `under`: a line below; `children`: what a press opens.
export const GetRow = ({ line = null, problem = "", ways = [], under = "", busy = false, error = "", children = null }) => <article className="oh-get">
  {line && <div className="oh-get-line"><span>{line[0]}</span>{line[1] && <b data-no-translate={line[2] ? undefined : ""}>{line[1]}</b>}</div>}
  {problem && <p>{problem}</p>}
  {ways.length > 0 && <div className="oh-get-ways">{ways.map(({ key, label, press, open }) => <button type="button" key={key} disabled={busy} aria-expanded={open} onClick={press}>{label}</button>)}</div>}
  {under && <p className="oh-get-under">{under}</p>}
  {children}
  {error && <p role="alert" className="oh-get-no">{error}</p>}
</article>;
