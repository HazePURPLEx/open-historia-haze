/*! Open Historia — research on Earth, on the Science screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Five lines for anybody, whatever he has in space (runtime/space/age/techsMore.js), on the page and the card of the space tree (ResearchPage.jsx).
import React, { useEffect, useMemo, useState } from "react";
import { hasFigures } from "../../runtime/countryParts.js";
import { programmesOn } from "../../runtime/space/age/programmes.js";
import { onWantedScience, takeWantedFind } from "../GameUI/science/openScience.js";
import { ResearchCard, ResearchTree } from "./ResearchPage.jsx";
import { useSpaceSaid } from "./useSpaceSaid.js";
import "./space.css";
import "./earth.css";

export function EarthResearch({ world, player, date, round, locked }) {
  const [pick, setPick] = useState(""), said = useSpaceSaid({ player, date, round }), when = useMemo(() => ({ date, round }), [date, round]), countries = useMemo(() => [...new Set([...programmesOn(world, date).map((one) => one.country), ...Object.keys(world?.politicalActors?.byPolity || {}).filter(hasFigures)])].sort((a, b) => a.localeCompare(b)), [world, date]);
  // (One asked for from elsewhere, the news of a skip.)
  useEffect(() => { const open = () => { const find = takeWantedFind(); if (find) setPick(find); }; open(); return onWantedScience(open); }, []);
  return <div className="oh-earth">
    <ResearchTree of="earth" world={world} pick={pick} onPick={(name) => { said.clear(); setPick(name); }} />
    <aside aria-label="Research on Earth"><ResearchCard side="earth" said={locked ? { ...said, busy: true } : said} {...{ world, player, when, pick, countries }} onPick={(name) => { said.clear(); setPick(name); }} /></aside>
  </div>;
}
