/*! Open Historia — the one way to get anywhere: the same line and the same buttons on every place's card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's yes, 28 December 2026, 19:41: zoom in, press a place, go there, on the Earth's maps, in Space and on foot. First stands when he would be there, or that he is; then up
// to three presses, always in this order: Go there (he travels), Fly there (he steers his own ship), Walk here (on foot, where he is). In space one more, for whoever has a power for it: Teleport there. One that can't be is not shown.
import React from "react";
import { Icon } from "../GameUI/menu/icons.jsx";
import "./getting.css";

export const STAYS = [["7", "A week"], ["30", "A month"], ["open", "Until I say"], ["lives", "I live there now"]];
export const Stay = ({ value, onChange, busy = false, stays = STAYS }) => <div className="oh-get-stay" role="group" aria-label="How long">{stays.map(([key, label]) => <button type="button" key={key} disabled={busy} aria-pressed={value === key} onClick={() => onChange(key)}>{label}</button>)}</div>;

// (On the small card of the map of space it is a row of small pictures: Space/near/near.css.)
const ICONS = { go: "ship", fly: "fly", walk: "walk", beam: "portal", turn: "back" };
// `line`: [what, when]; `ways`: [{ key, label, press }], the first in gold; `under`: a line below; `children`: what a press opens.
export const GetRow = ({ line = null, problem = "", ways = [], under = "", busy = false, error = "", children = null }) => <article className="oh-get">
  {line && <div className="oh-get-line" data-would={ways.some(({ key }) => key === "go") ? "" : undefined}><span>{line[0]}</span>{line[1] && <b data-no-translate={line[2] ? undefined : ""}>{line[1]}</b>}</div>}
  {problem && <p>{problem}</p>}
  {ways.length > 0 && <div className="oh-get-ways">{ways.map(({ key, label, press, open }) => <button type="button" key={key} disabled={busy} aria-expanded={open} title={[line && ways.some((one) => one.key === "go") ? line.slice(0, 2).join(" ").trim() : "", under].filter(Boolean).join(". ") || undefined} onClick={press}>{ICONS[key] && <Icon name={ICONS[key]} />}<span>{label}</span></button>)}</div>}
  {under && <p className="oh-get-under">{under}</p>}
  {children}
  {error && <p role="alert" className="oh-get-no">{error}</p>}
</article>;
