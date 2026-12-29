/*! Open Historia — what each place reports after a skip of space, and the way to it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The rows are runtime/space/age/reports.js's. They stand on the Timeline's page of the turn (GameUI/whatChanged.jsx) and on the Space screen, where he pressed (SpaceTime.jsx).
import React from "react";
import { openSpace } from "./openSpace.js";
import "./reports.css";

// A report's own place on the map of space (runtime/space/age/reports.js `go`).
const goThere = ({ page, place = "", star, region, level, people }) => openSpace(people ? { place: "peoples", craft: people } : page === "research" ? { tree: true } : page === "countries" ? { others: true } : region ? { level: 4, region } : star ? { level: 2, star } : place ? { place } : { level });
export const Reports = ({ reports }) => <ul className="oh-reports">{reports.map((one) => <li key={`${one.key}${one.name}`} data-bad={one.bad ? "" : undefined}><button type="button" className="oh-tap-row" onClick={() => goThere(one.go || {})}><span data-no-translate><b>{one.name}</b> {one.says}.</span>{one.more && <em data-no-translate>{one.more}</em>}</button></li>)}</ul>;
