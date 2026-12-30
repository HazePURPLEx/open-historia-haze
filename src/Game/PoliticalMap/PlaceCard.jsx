/*! Open Historia — a country's or a province's card on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a place is like, a few rows at a time. It writes out what it is given (runtime/regions/view.js, provinceView and countryView2)
// and names no stat of its own, so a new one shows here by being there.
import React, { useState } from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { shortDay } from "../GameUI/shortDay.js";

const ROWS = 6, HIS = 4, LOW = 45;
const ARROW = { up: " ↑", down: " ↓" };

const Bar = ({ value, hit = false }) => <span className="oh-flat-bar" data-low={!hit && value < LOW ? "" : undefined} data-hit={hit ? "" : undefined} aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></span>;
// A row, and what is under it where it has more to say (`all`: [{ name, say }]).
const Row = ({ row, warn = false, opened = false }) => {
  const [open, setOpen] = useState(opened), more = row.all?.length > 1;
  const said = <><span data-no-translate className={warn ? "warn" : undefined}>{row.say}{ARROW[row.change] || ""}</span>{more && <span aria-hidden="true" className="oh-flat-fold">{open ? "\u00a0▴" : "\u00a0▾"}</span>}</>;
  return <div data-row={row.key}>
    <dt>{row.name}</dt>
    <dd>{more ? <button type="button" className="oh-flat-row" aria-expanded={open} onClick={() => setOpen(!open)}>{said}</button> : said}</dd>
    {Number.isFinite(row.bar) && <Bar value={row.bar} />}
    {open && more && <ul>{row.all.map(({ name, say }) => <li key={name} data-no-translate><span>{name}</span><b>{say}</b></li>)}</ul>}
  </div>;
};
// Its past, a value for each month since `since`, oldest first.
const Line = ({ name, line: values, since }) => {
  const low = Math.min(...values), wide = Math.max(...values) - low || 1;
  const from = formatGameDateReadable(since, "MMMM YYYY");
  return <div data-row="line"><dt><span>{name}</span>{from && <> <span>since</span> <span data-no-translate>{from}</span></>}</dt>
    <dd><svg viewBox="0 0 300 44" preserveAspectRatio="none" role="img" aria-label="Each month since then"><polyline points={values.map((value, at) => `${((at / (values.length - 1)) * 300).toFixed(1)},${(40 - ((value - low) / wide) * 36).toFixed(1)}`).join(" ")} fill="none" stroke="#ffc04a" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg></dd>
  </div>;
};
const Titled = ({ name, children }) => <><h3>{name}</h3>{children}</>;

// `within`: the provinces of a country, to pick from by name; `back`: its country's name, on a province's card; `by`: the button that
// colours the map now, whose past is the one drawn; `first`: a row to stand first, with all of it to be seen, and
// after it those whose keys begin with its own; `get`: how to get there.
export function PlaceCard({ view, within = [], back = "", by = "", first = "", since = "", names, onPick, onBack, onClose, onOpen = null, get = null, top = null, children = null }) {
  const [all, setAll] = useState(false);
  // Those with a bar first, all of them; damage has a row of its own, above the rest.
  const own = view.rows.filter((row) => row.key !== "damage"), heads = own.filter((row) => Number.isFinite(row.bar)), rest = own.filter((row) => !Number.isFinite(row.bar)).sort((a, b) => b.key.startsWith(first) - a.key.startsWith(first)), rows = all ? rest : rest.slice(0, ROWS);
  const past = view.rows.find((row) => row.key === by && row.line?.length > 1) || view.rows.find((row) => row.line?.length > 1);
  const wars = view.wars && !top?.length ? view.wars.filter((war) => all || war.open).slice(0, all ? undefined : 2) : [], taken = back && view.war;
  const his = view.his || [], mine = all ? his : his.slice(0, HIS), only = [view.faith && { key: "faith", name: "Faith", say: view.faith.word }, view.history && { key: "history", name: "History changed", say: view.history.word, note: (view.history.why || []).map((one) => one.what).join(". ") }].filter(Boolean);
  return <>
    <button type="button" className="oh-flat-close" onClick={onClose} aria-label={back ? "Close province" : "Back to the world"}>✕</button>
    <h2 data-no-translate>{names(view.name)}</h2>
    {view.note && <p data-no-translate>{view.note}</p>}
    {get}
    {top}
    <dl>
      {view.holder !== view.country && view.country && view.holder && <Row warn row={{ key: "holder", name: "Held by", say: names(view.holder) }} />}
      {taken && <Row warn row={{ key: "war", name: "At war", say: view.war.title }} />}
      {taken && view.war.held > 0 && <div data-row="held"><dt><span data-no-translate>{names(view.war.by)}</span> <span>holds</span></dt><dd data-no-translate>{`${Math.round(view.war.held * 100)}%`}</dd><Bar hit value={view.war.held * 100} /></div>}
      {back && !view.war && view.damage && <Row row={{ key: "now", name: "Right now", say: "Rebuilding" }} />}
      {wars.map((war) => <div key={war.id} data-row="war"><dt>{war.over ? "The war" : "At war"}</dt><dd className={war.over ? undefined : "warn"} data-no-translate>{war.said}</dd><p data-no-translate>{[war.how, war.held && `${war.held}.`].filter(Boolean).join(" ")}</p></div>)}
      {view.warzones?.length > 0 && <Row row={{ key: "warzones", name: "Warzones", say: view.warzones.join(", ") }} />}
      {view.damage && <div data-row="damage"><dt>Damage</dt><dd data-no-translate>{back ? `${view.damage.word}, ${view.damage.value}%` : view.damage.where?.join(", ")}</dd>{back && <Bar hit value={view.damage.value} />}</div>}
      {heads.map((row) => <Row key={row.key} row={row} />)}
      {(view.crises || []).map((crisis) => <Row key={crisis.part} warn row={{ key: crisis.part, name: crisis.name, say: crisis.what }} />)}
      {rows.map((row) => <Row key={row.key === first ? `first:${row.key}` : row.key} row={row} opened={row.key === first} />)}
      {past && <Line name={past.name} line={past.line} since={since} />}
      {back && !his.length && <Row row={{ key: "his", name: "Yours here", say: "Nothing yet" }} />}
    </dl>
    {mine.length > 0 && <Titled name="Yours here"><dl>{mine.map((one, at) => <div key={`${one.kind}:${one.name}:${at}`} data-row="his"><dt data-no-translate>{one.name}{one.count > 1 && !["movement", "faith"].includes(one.kind) ? ` ×${one.count}` : ""}</dt><dd data-no-translate>{one.open && onOpen ? <button type="button" className="oh-flat-row" onClick={() => onOpen(one)}>{one.say || "›"}</button> : one.say}</dd></div>)}</dl></Titled>}
    {(rest.length > ROWS || his.length > HIS) && <button type="button" className="oh-flat-more" onClick={() => setAll(!all)}>{all ? "Show fewer" : "Show all"}</button>}
    {only.length > 0 && <Titled name="Only you see this"><dl>{only.map((row) => <React.Fragment key={row.key}><Row row={row} />{row.note && <p data-no-translate>{row.note}</p>}</React.Fragment>)}</dl></Titled>}
    {view.log?.length > 0 && <Titled name="What happened here"><ul className="oh-flat-log">{view.log.map((row, at) => <li key={`${row.date}:${at}`} data-no-translate><time>{shortDay(row.date) || row.date}</time> {row.what}</li>)}</ul></Titled>}
    {children}
    {within.length > 1 && <select aria-label="Pick a province" value="" onChange={(event) => event.target.value && onPick(event.target.value)}>
      <option value="">Or pick a province</option>
      {within.map(({ id, name }) => <option key={id} value={id} data-no-translate="">{name}</option>)}
    </select>}
    {back && <button type="button" className="oh-flat-more" onClick={onBack}>All of <span data-no-translate>{names(back)}</span></button>}
  </>;
}
