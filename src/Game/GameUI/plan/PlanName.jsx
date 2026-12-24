/*! Open Historia — a plan and who it is with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { Link } from "../window/Link.jsx";
import { peopleOfPlan } from "./plan.js";

export const Names = ({ names }) => names.map((name, index) => <React.Fragment key={name}>{index > 0 ? ", " : ""}<Link to={{ kind: "person", name }}>{name}</Link></React.Fragment>);
// What it is, then whom it is with; one named for the only person it is with leads to them by its own name ("Dinner with Priya Nair").
export function PlanName({ what, who = "" }) {
  const names = peopleOfPlan({ with: who });
  // (By the whole of the name: "Ann" isn't in "Annual review".)
  const at = names.length === 1 ? what.indexOf(names[0]) : -1, letter = (one) => /\p{L}/u.test(one || "");
  if (at >= 0 && !letter(what[at - 1]) && !letter(what[at + names[0].length])) return <Link to={{ kind: "person", name: names[0] }}>{what}</Link>;
  return <><b data-no-translate>{what}</b>{names.length ? <> <span>with</span> <Names names={names} /></> : null}</>;
}
