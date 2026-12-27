/*! Open Historia — "Your story so far", his campaign as a page of months © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the records keep (runtime/storySoFar.js), newest month first: a face or a sign, the day, what happened, and a press that opens who or
// where it was, with Back to come here again. It writes nothing and asks nothing.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { getActiveWorldDirection } from "../../../runtime/gameFeatures.js";
import { diffGameDays, formatGameDateReadable } from "../../../runtime/gameDates.js";
import { STORY_PARTS, storySoFar } from "../../../runtime/storySoFar.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { openSpace } from "../../Space/openSpace.js";
import { usesPhoneForChats } from "../hudDock.js";
import { Face } from "../people/PersonPage.jsx";
import { useUnseenEventIds } from "../useUnseenEvents.js";
import "../window/openSpot.js";
import { spotOf } from "../window/spots.js";
import { goTo } from "../window/trail.js";
import "./storySoFar.css";

const FEW = 6;
const whole = (value) => value;
const COLOURS = { people: "#e39aa5", work: "#d6a54b", power: "#93b8e6", science: "#5fc9b1", world: "#a9b0b7" };
// The things a life is told by, a little larger than the rest.
const GREAT = new Set(["ring", "child", "office", "prize", "money"]);
// i18n-ignore: drawings, not words.
const SIGNS = {
  met: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c2.2.8 3.5 2.8 3.5 5.5",
  heart: "M12 20s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.3 12 20 12 20z",
  ring: "M12 21a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM9 3h6l1.5 2.5L12 8 7.5 5.5z",
  parted: "M4 12h6M14 12h6M10 7l4 10",
  child: "M12 8.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 8.5V15M7 11l5 1 5-1M9 21l3-6 3 6",
  work: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  business: "M4 20V10l5-4v14M9 20V4h11v16M13 8h3M13 12h3M13 16h3M3 20h18",
  money: "M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6 10v4M18 10v4",
  press: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-3 1.7M7 9h7M7 12.5h7M7 16h4",
  prize: "M8 4h8v5a4 4 0 0 1-8 0zM8 5H4.5c0 3 1.2 4.5 3.5 5M16 5h3.5c0 3-1.2 4.5-3.5 5M12 13v4M8.5 20h7M10 17h4",
  office: "M4 20h16M6 20V10M10 20V10M14 20V10M18 20V10M3.5 10h17L12 4z",
  vote: "M5 12h14v8H5zM9 12V4h6v8M9 15.5h6",
  law: "M7 3h9l3 3v15H7zM10 9h6M10 13h6M10 17h4",
  war: "M5 4l11 11M19 4L8 15M5 15l4 4M19 15l-4 4M4.5 19.5l2-2M19.5 19.5l-2-2",
  net: "M4 5h16v5H4zM4 14h16v5H4zM7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6",
  science: "M10 3h4M11 3v6l-5.5 9.5A1.7 1.7 0 0 0 7 21h10a1.7 1.7 0 0 0 1.5-2.5L13 9V3M8 15h8",
  space: "M12 3c3.5 2.5 4.5 6.5 4 11H8c-.5-4.5.5-8.5 4-11zM8 11l-3 4v3l3.5-2M16 11l3 4v3l-3.5-2M12 17v4M12 8.5h.01",
  world: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9S9 6 12 3z",
};
const Sign = ({ sign }) => <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={SIGNS[sign] || SIGNS.world} /></svg>;
const Lock = () => <svg className="oh-story-lock" role="img" aria-label="Only you know" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><title>Only you know</title><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></svg>;

// How long it has been, told the way anybody would.
const lasted = (from, to) => {
  const days = from && to ? diffGameDays(from, to) : null;
  if (!(days > 0)) return "";
  return days < 60 ? `${days} ${days === 1 ? "day" : "days"}` : days < 730 ? `${Math.round(days / 30.44)} months` : `${Math.floor(days / 365.25)} years`;
};
// Where he was on it, for when he comes back from what he pressed. (Of the one campaign, and never kept.)
let was = { of: "", part: "", shown: FEW, row: "" };

export function StorySoFar({ fmt, onClose }) {
  const world = useRuntimeState("world", whole), events = useRuntimeState("events", whole), game = useRuntimeState("game", whole), unseen = useUnseenEventIds();
  const of = `${game?.id || ""}|${game?.country || ""}|${game?.startDate || ""}`, back = was.of === of ? was : { part: "", shown: FEW, row: "" };
  const [part, setPart] = useState(back.part), [shown, setShown] = useState(back.shown), list = useRef(null);
  const story = useMemo(() => storySoFar({ world, events: events || [], game: game || {}, unseen, fmt }), [world, events, game, unseen, fmt]);
  const beats = getActiveWorldDirection()?.scriptedEvents || [], phone = usesPhoneForChats(world), date = String(game?.gameDate ?? "");
  useEffect(() => { const row = back.row; was = { ...was, row: "" }; if (row) [...(list.current?.querySelectorAll("[data-row]") || [])].find((one) => one.dataset.row === row)?.scrollIntoView({ block: "center" }); /* once, as the page opens */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // What a row's press opens, or null: then it is only told.
  const spotFor = ({ link }) => { if (!link) return null; const spot = link.kind ? spotOf(world, link, { date, beats, events: events || [] }) : link; return spot && (spot.screen !== "power" || phone) ? spot : null; };
  const go = (row, spot) => { was = { of, part, shown, row: row?.id || "" }; if (spot.screen === "space") { onClose?.(); openSpace({ place: spot.place || "", tree: spot.tree === true }); } else goTo(spot); };

  const parts = STORY_PARTS.filter(([key]) => story.months.some(({ rows }) => rows.some((row) => row.part === key)));
  const chosen = parts.some(([key]) => key === part) ? part : "";
  const months = story.months.map((month) => ({ ...month, rows: chosen ? month.rows.filter((row) => row.part === chosen) : month.rows, own: chosen ? 0 : month.own })).filter(({ rows, own }) => rows.length || own);
  const { count } = story, sums = !count ? [] : [[lasted(story.from, story.to), "since you began"], [count.met, count.met === 1 ? "person met" : "people met"], [count.born, count.born === 1 ? "child" : "children"], [count.won, count.won === 1 ? "win" : "wins"], [count.leads, count.leads === 1 ? "country led" : "countries led"], [count.businesses, count.businesses === 1 ? "business begun" : "businesses begun"], [count.found, count.found === 1 ? "discovery" : "discoveries"]].filter(([value]) => value);
  const narrow = (key) => { setPart(key); setShown(FEW); };
  return <div className="oh-story" ref={list}>
    <section className="ohc-card oh-story-top" aria-label="Your story so far"><small>Your story so far</small>
      {sums.length > 0 && <dl>{sums.map(([value, label]) => <div key={label}><dt>{label}</dt><dd data-no-translate>{value}</dd></div>)}</dl>}
      {story.held && <p role="status">It stops where your last time skip began, until you have read what happened in it.</p>}
    </section>
    {parts.length > 1 && <div className="oh-win-top" role="group" aria-label="What to show"><button type="button" aria-pressed={!chosen} onClick={() => narrow("")}>Everything</button>{parts.map(([key, name]) => <button key={key} type="button" aria-pressed={chosen === key} onClick={() => narrow(key)}>{name}</button>)}</div>}
    {months.length === 0 && !story.held && <section className="ohc-card"><p>Nothing yet. The people you meet, the work you take, the votes you win and what you build are told here, month by month, as they happen.</p></section>}
    {months.slice(0, shown).map(({ month, rows, own }) => <section key={month} className="oh-story-month" aria-label={formatGameDateReadable(`${month}-01`, "MMMM YYYY")}>
      <h3 data-no-translate>{formatGameDateReadable(`${month}-01`, "MMMM YYYY")}</h3>
      <ol>{rows.map((row) => {
        const spot = spotFor(row), inside = <>
          {row.name ? <Face name={row.name} colour={COLOURS[row.part]} /> : <span className="oh-story-sign" style={{ color: COLOURS[row.part] }}><Sign sign={row.sign} /></span>}
          <span><b data-no-translate={row.part === "world" || row.sign === "press" ? "" : undefined}>{row.text}</b>{row.secret && <Lock />}<time data-no-translate dateTime={row.date}>{formatGameDateReadable(row.date, "D MMMM")}</time></span>
        </>;
        return <li key={row.id} data-row={row.id} data-great={GREAT.has(row.sign) ? "" : undefined}>{spot ? <button type="button" onClick={() => go(row, spot)}>{inside}<i aria-hidden="true">›</i></button> : <div>{inside}</div>}</li>;
      })}</ol>
      {own > 0 && <p className="oh-story-own"><span>{own === 1 ? "And one moment of your own life." : `And ${own} moments of your own life.`}</span> <button type="button" className="oh-win-quiet" onClick={() => go(null, { screen: "events" })}>Read them in Events</button></p>}
    </section>)}
    {months.length > shown && <button type="button" className="oh-win-quiet" onClick={() => setShown((had) => had + FEW)}>{months.length - shown === 1 ? "Further back (1 month)" : `Further back (${months.length - shown} months)`}</button>}
  </div>;
}
