/*! Open Historia — the Power screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One screen for the whole climb (docs/integration/politics-rework/plan.md; HazePURPLEx, 2026-12-22 21:09: "Im fully happy for you to
// re-work the politicas screen"): how he stands in a country, the people in power there, its votes and laws, how it is doing, and the wars.
// Opened from the bottom bar and from a country's card on the map. In his kind of game it stands where Laws, Government and the
// Politics pages stood. It draws what the game keeps: nothing on it is sent to the AI, and what it saves is the laws' and the government's
// own, as before.
import React, { useEffect, useMemo, useState } from "react";
import { isContactNotCountry } from "../../../runtime/contacts.js";
import { getActiveWorldDirection } from "../../../runtime/gameFeatures.js";
import { COUNTRIES_WITH_A_CAST } from "../../../runtime/inPower/index.js";
import { polityDisplayName } from "../../../runtime/polityNames.js";
import { countryView2, mapKnown } from "../../../runtime/regions/index.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { countryView } from "../../../runtime/countryTold.js";
import { withSumsBegun } from "../../../runtime/countrySums.js";
import { ADVISOR_PROMPT_EVENT } from "../../../runtime/quickCommands.js";
import { useUnseenEventIds } from "../useUnseenEvents.js";
import { OneWindow } from "../window/OneWindow.jsx";
import { ReadFirst } from "../window/ReadFirst.jsx";
import { GovernmentPanel } from "../government.jsx";
import { governmentHand, bodiesOf } from "../../../runtime/government.js";
import { askAdvisor } from "../../../runtime/quickCommands.js";
import { CountryTab } from "./CountryTab.jsx";
import { HomeHere } from "./HomeHere.jsx";
import { powerView } from "./model.js";
import { onWantedPower, POWER_TABS, takeWantedPower } from "./openPower.js";
import { PoliticiansTab } from "./PoliticiansTab.jsx";
import { MovementPart } from "./MovementPart.jsx";
import { StandPart } from "./StandPart.jsx";
import { StandingTab } from "./StandingTab.jsx";
import { TakePart } from "./TakePart.jsx";
import { cityIn } from "../../../runtime/turf/areas.js";
import { UnderworldTab } from "./UnderworldTab.jsx";
import { hasPowerUpThere } from "../../../runtime/space/age/powerUpThere.js";
import { CountryUpThere, UpThereTab } from "./UpThereTab.jsx";
import { VotesTab } from "./VotesTab.jsx";
import { OwnArmy } from "./OwnArmy.jsx";
import { UnitDesigner } from "./UnitDesigner.jsx";
import { waysOf } from "./ways.js";
import { WarPart } from "./WarPart.jsx";
import { WarsTab } from "./WarsTab.jsx";
import "../politics/politics.css";
import "./country.css";
import "./power.css";

const dateOf = (game) => String(game?.gameDate ?? ""), playerOf = (game) => String(game?.country ?? ""), roundOf = (game) => Number(game?.round) || 0;
// Where he was last, while the page is open.
const FIRST = COUNTRIES_WITH_A_CAST[0];
let kept = { place: "", tab: "standing", person: "" };

// A country nobody's numbers are kept of, in the few facts its record has.
function PlainCountry({ world, place, when }) {
  const view = useMemo(() => (mapKnown(world) ? countryView2(world, place, when) : null), [world, place, when]);
  if (!view) return <p>Nothing is kept of how this country is doing yet.</p>;
  return <div className="oh-country"><article className="ohc-card">{view.rows.map((row) => <div className="pol-line" key={row.key}><span>{row.name}</span><b data-no-translate>{row.say}</b></div>)}</article></div>;
}

// Kept from one drawing to the next, and worked out again only for another world, country or day. (In hooks of their own: within the page the compiler
// can't keep them, as another hook is asked while they are in use, and each press of a tab worked it all out anew.)
const usePowerView = (world, place, when) => useMemo(() => (world ? powerView(world, place, when) : null), [world, place, when]);
const useCountries = (world) => useMemo(() => [...new Set([...COUNTRIES_WITH_A_CAST, ...Object.keys(world?.politicalActors?.byPolity || {}).filter((name) => !isContactNotCountry(world, name)).sort()])], [world]);

export function PowerScreen({ onClose }) {
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", dateOf) || "", player = useRuntimeState("game", playerOf) || "", round = useRuntimeState("game", roundOf) || 0;
  const home = String(world?.person?.home || "").trim();
  const [at, setAt] = useState(() => { const wanted = takeWantedPower(); return wanted ? { ...kept, person: "", stand: "", design: false, ...Object.fromEntries(Object.entries(wanted).filter(([, value]) => value)) } : kept; });
  useEffect(() => onWantedPower(() => { const wanted = takeWantedPower(); if (wanted) setAt((was) => ({ ...was, person: "", stand: "", design: false, ...Object.fromEntries(Object.entries(wanted).filter(([, value]) => value)) })); }), []);
  useEffect(() => { kept = at; }, [at]);
  // (What he asks his Advisor from here is in the Advisor's box: this makes way for it, and is where he left it when he comes back.)
  useEffect(() => { window.addEventListener(ADVISOR_PROMPT_EVENT, onClose); return () => window.removeEventListener(ADVISOR_PROMPT_EVENT, onClose); }, [onClose]);
  const when = useMemo(() => ({ date, beats: getActiveWorldDirection()?.scriptedEvents || [], player }), [date, player]);
  const place = `${at.place || home || FIRST}`, view = usePowerView(world, place, when);
  const city = cityIn(place, date), upThere = useMemo(() => hasPowerUpThere(world, date), [world, date]);
  const has = { standing: true, politicians: Boolean(view?.people.length), votes: true, country: true, wars: Boolean(view?.wars), space: upThere, underworld: Boolean(city) };
  const tabs = POWER_TABS.filter(([key]) => has[key]), tab = tabs.some(([key]) => key === at.tab) ? at.tab : "standing";
  // (Which of the ways to the top is open: the one he pressed, or standing where he pressed "Stand here" on the map.)
  const ways = world && tab === "standing" ? waysOf(world, place, when, view?.grip) : [], way = ways.find((one) => one.key === (at.stand ? "stand" : at.way))?.key || "";
  const go = (next) => setAt((was) => ({ ...was, ...next }));
  const chips = [...new Set([home, place, ...(view?.elsewhere || []).filter((one) => one.foothold).map((one) => one.country)])].filter(Boolean).slice(0, 5);
  const others = useCountries(world).filter((country) => !chips.includes(country));
  const governs = useMemo(() => Boolean(governmentHand(world, player)?.find(place)), [world, player, place]);
  const counted = Boolean(world && countryView(withSumsBegun(world, place, date), place));
  // (What a time skip did isn't given away here before he has read it.)
  const unread = useUnseenEventIds().size > 0;
  if (!view) return null;
  if (at.design && tab === "wars" && !unread) return <UnitDesigner world={world} date={date} player={player} round={round} onDone={() => go({ design: false })} />;
  return <OneWindow name="Power" className="oh-power oh-politics" tabs={tabs} tab={tab} onTab={(key) => go({ tab: key, person: "" })} page={`${place}:${tab}:${at.person}`} spot={{ screen: "power", place, tab, person: at.person || "" }} said={(tab === "politicians" && view?.people?.find((one) => one.id === at.person)?.name) || "Power"} onClose={onClose}
    beside={!["wars", "space"].includes(tab) && <div className="oh-win-top" role="group" aria-label="Country">
        {chips.map((country) => <button type="button" key={country} aria-pressed={country === place} onClick={() => go({ place: country, person: "" })} data-no-translate>{polityDisplayName(country)}</button>)}
        <select aria-label="Another country" value="" onChange={(event) => event.target.value && go({ place: event.target.value, person: "" })}><option value="">Another country</option>{others.map((country) => <option key={country} value={country} data-no-translate="">{polityDisplayName(country)}</option>)}</select>
      </div>}>
        {unread ? <ReadFirst onClose={onClose} /> : <>
        {tab === "standing" && <StandingTab grip={view.grip} coming={view.coming} done={view.done} elsewhere={view.elsewhere} names={polityDisplayName} onPlace={(country) => go({ place: country, stand: "" })} onTab={(key) => go({ tab: key })}
          ways={ways} way={way} onWay={(key) => go({ way: key, stand: "" })}>
          {way === "stand" ? <StandPart key={`${place}:${at.stand || ""}`} world={world} place={place} when={when} player={player} round={round} leads={view.grip.leads} mine={view.mine} wanted={at.stand || ""} />
            : way === "movement" ? <MovementPart key={`movement:${place}`} world={world} place={place} when={when} player={player} round={round} />
            : way === "take" ? <TakePart key={`take:${place}`} world={world} place={place} when={when} player={player} round={round} leads={view.grip.leads} front={view.grip.front} masked={view.grip.masked} mine={view.mine} names={polityDisplayName} />
            : way === "army" ? <OwnArmy onDesign={() => go({ tab: "wars", design: true })} world={world} date={date} player={player} beats={when.beats} round={round} names={polityDisplayName} /> : null}
        </StandingTab>}
        {tab === "politicians" && <PoliticiansTab people={view.people} person={at.person} listensTo={view.listensTo} grip={view.grip} date={date} world={world} player={player} onPerson={(id) => go({ person: id })} />}
        {tab === "votes" && <VotesTab world={world} place={place} names={polityDisplayName} cards={view.cards} later={view.later} leaning={view.leaning} carriers={view.carriers} carries={view.carries} grip={view.grip} own={view.own} date={date} at={{ world, ...when, round }} />}
        {tab === "country" && <>
          {counted ? <CountryTab world={world} place={place} date={date} beats={when.beats} onAsk={askAdvisor} /> : <PlainCountry world={world} place={place} when={when} />}
          <CountryUpThere world={world} place={place} date={date} />
          {(governs || bodiesOf(world, player, place).institutions.length > 0) && <article className="ohc-card oh-win-set"><small>{governs ? "Your government here" : "Its institutions"}</small><GovernmentPanel inPage place={place} key={`government:${place}`} /></article>}
          <div className="oh-win-set"><HomeHere world={world} place={place} home={home} player={player} names={polityDisplayName} /></div>
        </>}
        {tab === "space" && <UpThereTab world={world} date={date} />}
        {tab === "underworld" && <UnderworldTab world={world} city={city} date={date} player={player} round={round} onMap={onClose} />}
        {tab === "wars" && <WarsTab world={world} when={when} names={polityDisplayName} onClose={onClose} own={<OwnArmy onDesign={() => go({ design: true })} world={world} date={date} player={player} beats={when.beats} round={round} names={polityDisplayName} />} part={(war, glance) => <WarPart world={world} war={war} glance={glance} date={date} player={player} beats={when.beats} round={round} home={home} names={polityDisplayName} onAsk={askAdvisor} />} />}
        </>}
  </OneWindow>;
}
