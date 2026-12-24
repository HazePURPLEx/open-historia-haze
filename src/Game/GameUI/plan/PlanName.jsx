/*! Open Historia — a plan and who it is with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { Link } from "../window/Link.jsx";
import { peopleOfPlan } from "./plan.js";

export const Names = ({ names }) => names.map((name, index) => <React.Fragment key={name}>{index > 0 ? ", " : ""}<Link to={{ kind: "person", name }}>{name}</Link></React.Fragment>);
// What it is, then whom it is with; one named for the only person it is with leads to them by its own name ("Dinner with Priya Nair").
export function PlanName({ what, who = "" }) {
  const names = peopleOfPlan({ with: who });
  if (names.length === 1 && what.includes(names[0])) return <Link to={{ kind: "person", name: names[0] }}>{what}</Link>;
  return <><b data-no-translate>{what}</b>{names.length ? <> <span>with</span> <Names names={names} /></> : null}</>;
}
