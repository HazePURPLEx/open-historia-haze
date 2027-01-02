/*! Open Historia — the "what changed" card of a time skip © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "One 'what changed' page. Three lines at most each … Nothing changed, nothing shown." (docs/integration/THE-PLAN.md; HazePURPLEx
// said yes to it, 2026-12-22.) Shown once every event of the skip has been read: under the last of them as he reads it, and first when he
// comes back to the turn (time.jsx). The lines are the turn's own (runtime/whatChanged.js), in the order they matter to him, and the name
// of each part leads to its page (docs/integration/one-look/plan.md: everything leads somewhere).
import React, { lazy, Suspense } from "react";
import { usesPhoneForChats } from "./hudDock.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import "./window/openSpot.js";
import { goTo } from "./window/trail.js";
import { openCharacterTab } from "./characterTabs.js";
import { goToNet } from "../PoliticalMap/store.js";
import { openSpace } from "../Space/openSpace.js";
import { Reports } from "../Space/Reports.jsx";

// (What draws a world or a colony is only fetched where a skip has one to show.)
const HappenedPicture = lazy(() => import("../Space/HappenedPicture.jsx"));
const FoundNow = lazy(() => import("../Space/WorthNow.jsx").then((made) => ({ default: made.FoundNow })));

// Where each part of it is kept: his country's pages on Power, by name, or it opens on whichever country he looked at last.
const PAGES = Object.freeze({
  rivals: { space: true },
  business: { screen: "business", tab: "ventures" },
  family: { screen: "people", tab: "home" },
  people: { screen: "people", tab: "circle" },
  politics: { screen: "power", tab: "standing" },
  country: { screen: "power", tab: "country" },
  places: { screen: "power", tab: "standing" },
  wars: { screen: "power", tab: "wars" },
  net: { map: true },
  found: { space: true, tree: true },
  space: { space: true },
});
const homeOf = (world) => String(world?.person?.home ?? "").trim();
const lead = (system, home) => { const page = PAGES[system]; if (page.map) { goToNet(); return; } if (page.space) { openSpace(page.tree ? { tree: true } : {}); return; } if (!goTo(page.screen === "power" ? { ...page, place: home } : page)) openCharacterTab(page.tab); };

const daysOf = (world) => (world?.whatChanged?.to ? `${world.whatChanged.from} ${world.whatChanged.to}` : "");

const WhatChanged = ({ parts }) => {
  const personal = useRuntimeState("world", usesPhoneForChats), home = useRuntimeState("world", homeOf), [from, to] = (useRuntimeState("world", daysOf) || " ").split(" ");
  if (!parts.length) return null;
  return <section className="oh-events-changed" aria-label="What changed" data-oh-what-changed="">
    <h3>What changed for you</h3>
    <div>
      {parts.map(({ system, title, lines, reports }) => <div key={system}>
        {personal && PAGES[system] ? <button type="button" className="oh-win-quiet oh-tap-row" onClick={() => lead(system, home)}><span>{title}</span><span aria-hidden="true"> ›</span></button> : <small>{title}</small>}
        {system === "space" && to && !reports && <Suspense fallback={null}><HappenedPicture {...{ from, to }} /></Suspense>}
        {reports ? <Reports reports={reports} /> : personal && system === "found" && to ? <Suspense fallback={null}><FoundNow {...{ from, to, lines }} /></Suspense> : lines.map((line) => <p key={line} data-no-translate>{line}</p>)}
      </div>)}
    </div>
  </section>;
};

// "While you were away": all that went on on Earth while it was stopped for him, on the turn he came home by (runtime/space/age/homecoming.js awayPage).
export const WhileYouWereAway = ({ page }) => page?.parts?.length > 0 && <section className="oh-events-changed" aria-label="While you were away" data-oh-while-away="">
  <h3>While you were away</h3>
  <p>{formatGameDateReadable(page.since, "D MMMM YYYY")} to {formatGameDateReadable(page.to, "D MMMM YYYY")}</p>
  <div>
    {page.parts.map(({ title, lines }) => <div key={title}>
      <small>{title}</small>
      {lines.map((line) => <p key={line} data-no-translate>{line}</p>)}
    </div>)}
  </div>
</section>;

export default WhatChanged;
