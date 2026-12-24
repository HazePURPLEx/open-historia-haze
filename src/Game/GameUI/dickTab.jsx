/*! Open Historia — Dick's little black book, on the Character screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Add section just for dick and all the pussys hes made secret agreements with lol a internal system and, he could have a
// section that focus on him" (HazePURPLEx, 2026-12-17). The voice of his that speaks in every reply keeps this page
// (runtime/dicksBook.js): how he is doing, the titles he has earned, what he has to boast of, his secret pacts, and what
// each of them had to say of him. Nobody but the two of them ever sees it.
//
// On the You screen, under The ledgers, in the one look (window/kit.js), with his red ribbon down the side of the first card. What he counts are the sums every other
// page has (household.js "What the log adds up to"), and his aim the children that have come of it (dicksBook.js aimOf).

import React, { useMemo, useState } from "react";
import { betScore, targetWords } from "../../runtime/sizeBets.js";
import { spoiltWomen, stillFeels, wordOfHim } from "../../runtime/afterHim.js";
import { BESTS } from "../../runtime/sexRecords.js";
import { aimOf, boastsOf, bookOwner, moodOf, titlesOf } from "../../runtime/dicksBook.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { knownWomen, normalizeHousehold } from "../../runtime/household.js";
import { withoutFamily } from "../../runtime/people.js";
import { askAdvisor } from "../../runtime/quickCommands.js";
import { sceneGate } from "../../runtime/sceneGate.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { action, card, field, pill, soft } from "./window/kit.js";
import { Link } from "./window/Link.jsx";

const GILT = "#d6a54b", RIBBON = "#dc2626", PAGE = "#f4f1ea";
const leather = { ...card, marginBottom: 0 };
const heading = { color: "#bfc5cb", fontSize: "0.88rem", fontWeight: 700, margin: "0 0 0.5rem" };
const rule = "1px solid rgba(244,241,234,0.12)";
const button = (strong = false) => pill(strong);
const day = (date) => formatGameDateReadable(date, "D MMM YYYY") || date;
// His calls ("it is sex act lol not a business deal", HazePURPLEx, 2026-12-21): the stored statuses, in a call's words.
const STATUS = { talking: ["Still teasing", "#fde68a"], deal: ["Promised", "#86efac"], paid: ["Done", GILT], "hung up": ["She hung up on him", "rgba(244,241,234,0.6)"] };

const selectHousehold = (world) => world?.household ?? null;
const selectCircle = (world) => world?.circle ?? null;
const selectBorn = (world) => world?.character?.born ?? "";

export const DickTab = ({ date = "" }) => {
  const household = useRuntimeState("world", selectHousehold);
  const circle = useRuntimeState("world", selectCircle);
  const born = useRuntimeState("world", selectBorn);
  const [who, setWho] = useState("");
  const him = bookOwner({ household });
  const h = useMemo(() => normalizeHousehold(household), [household]);
  const mood = moodOf(household, date);
  const titles = useMemo(() => titlesOf(household), [household]);
  const boasts = useMemo(() => boastsOf(household), [household]);
  const women = useMemo(() => withoutFamily([...knownWomen(household), ...(circle?.people || []).map((person) => person?.name)], circle)
    .filter((name) => sceneGate({ household, circle, character: { born } }, [name], { date }).ok).sort((a, b) => a.localeCompare(b)), [household, circle, born, date]);
  const aim = useMemo(() => aimOf({ household, circle, character: { born } }, date), [household, circle, born, date]);
  const word = useMemo(() => wordOfHim(h), [h]);
  const spoilt = useMemo(() => spoiltWomen(h), [h]);
  const feeling = useMemo(() => h.log.rows.map((row) => row.name).filter((name) => stillFeels(h, name, date) >= 0), [h, date]);
  if (!him) return null;
  const called = h.dick.names.at(-1)?.name || titles.filter((title) => title.got).at(-1)?.title || "";
  // (Only what there is any of. A night is one however many share it: each woman's times are her own.)
  const numbers = [["Women", boasts.women], ["Nights", boasts.nights], ["Nights with more than one", boasts.groups], ["Times, with each of them", boasts.times], ["Their orgasms", boasts.orgasms], ["Who love his size", boasts.loves]].filter(([, value]) => value > 0);
  return (
    <div data-oh-dick="" style={{ display: "grid", gap: "0.8rem" }}>
      <section style={{ ...leather, borderLeft: `7px solid ${RIBBON}`, display: "flex", flexWrap: "wrap", gap: "0.9rem 1.4rem" }} aria-label={him}>
        <div style={{ flex: "1 1 15rem" }}>
          <div style={{ color: PAGE, fontSize: "1.35rem", fontWeight: 900 }}><span data-no-translate>{him}</span>{called ? <span data-no-translate style={{ color: GILT, fontSize: "0.95rem", fontWeight: 700 }}>{`, ${called}`}</span> : null}</div>
          <div style={{ background: PAGE, borderRadius: "10px 10px 10px 0", color: "#1c1512", display: "inline-block", fontSize: "0.92rem", fontWeight: 700, margin: "0.5rem 0", maxWidth: "26rem", padding: "0.55rem 0.8rem" }}>{mood.says}</div>
          <div style={soft}>{mood.word}{mood.days === null ? "" : mood.days === 0 ? " · saw action today" : ` · ${mood.days} ${mood.days === 1 ? "day" : "days"} since he last saw action`}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.6rem" }}>
            <button type="button" style={button(true)} onClick={() => askAdvisor(`${him}, thoughts?`)}>Ask him</button>
            <button type="button" style={button()} onClick={() => askAdvisor(`${him}, who around me right now would you go for, and why?`)}>Who has caught his eye?</button>
          </div>
        </div>
      </section>

      <div style={{ alignItems: "start", display: "grid", gap: "0.8rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 18rem), 1fr))" }}>
        <section style={leather} aria-label="His aim">
          <h3 style={heading}>His aim</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem 1.8rem" }}>
            {[["Got pregnant", aim.women], ["On the way", aim.onTheWay], ["Born", aim.born]].map(([label, value]) => <div key={label}><div style={soft}>{label}</div><div data-no-translate style={{ color: PAGE, fontSize: "1.5rem", fontWeight: 800 }}>{value}</div></div>)}
          </div>
          {aim.by.length + aim.unnamed.length === 0 && <p>Nobody yet. He says it's only a matter of time.</p>}
          {aim.by.map((row) => (
            <div key={row.name} className="pol-line" style={{ borderTop: rule }} data-oh-aim="">
              <span><Link to={{ kind: "person", name: row.name }}>{row.name}</Link></span>
              <b data-no-translate>
                {row.onTheWay.map((one) => <em key={one.id} style={{ color: "#f9a8d4", fontSize: "0.92rem" }}>{[one.week === null ? "On the way" : `Week ${one.week}`, one.due && `due ${day(one.due)}`, one.expecting].filter(Boolean).join(" · ")}</em>)}
                {row.children.map((child) => <em key={child.id} style={{ color: PAGE, fontSize: "0.92rem" }}>{[child.name || "Not yet named", child.born && `born ${day(child.born)}`].filter(Boolean).join(", ")}</em>)}
              </b>
            </div>
          ))}
          {aim.unnamed.length > 0 && <div className="pol-line" style={{ borderTop: rule }}><span>Mother not written down</span><b data-no-translate>{aim.unnamed.map((child) => <em key={child.id} style={{ color: PAGE, fontSize: "0.92rem" }}>{[child.name || "Not yet named", child.born && `born ${day(child.born)}`].filter(Boolean).join(", ")}</em>)}</b></div>}
          <div style={{ marginTop: "0.4rem" }}><Link to={{ kind: "family" }}>When one may begin</Link></div>
        </section>
        <section style={leather} aria-label="His numbers">
          <h3 style={heading}>His numbers</h3>
          {!numbers.length && <p>Nothing on the board yet.</p>}
          {numbers.map(([label, value]) => <div key={label} className="pol-line" style={{ borderTop: rule }}><span>{label}</span><b><span data-no-translate>{value.toLocaleString("en-GB")}</span>{label === "Women" && boasts.unlogged > 0 && <em>{`${boasts.unlogged} with no night on the log`}</em>}</b></div>)}
          {boasts.most && <div className="pol-line" style={{ borderTop: rule }}><span>Mostly</span><b data-no-translate>{`${boasts.most.name}, ${boasts.most.count}`}</b></div>}
          {boasts.regular && <div className="pol-line" style={{ borderTop: rule }}><span>His regular</span><b><Link to={{ kind: "person", name: boasts.regular.name }}>{boasts.regular.name}</Link><em data-no-translate>{`${boasts.regular.nights} ${boasts.regular.nights === 1 ? "night" : "nights"}`}</em></b></div>}
        </section>
      </div>

      {h.bedroom.body && (
        <section style={{ ...leather, display: "grid", gap: "0.7rem 1.4rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))" }} aria-label="What he leaves behind him">
          <div>
            <h3 style={heading}>Word of him</h3>
            <div style={{ color: PAGE, fontSize: "0.95rem", fontWeight: 800 }}>{word.said}</div>
            <div style={{ background: "rgba(244,241,234,0.12)", borderRadius: "3px", height: "6px", margin: "0.4rem 0", overflow: "hidden" }} aria-hidden="true"><div style={{ background: GILT, height: "100%", width: `${word.next ? Math.min(100, Math.round((word.women / word.next.at) * 100)) : 100}%` }} /></div>
            <div style={soft}>{word.next ? <>{word.next.said} at {word.next.at}</> : "Everyone who is going to hear has heard."}</div>
          </div>
          <div>
            <h3 style={heading}>Still feeling him</h3>
            {feeling.length ? feeling.map((name) => <div key={name}><Link to={{ kind: "person", name }}>{name}</Link></div>) : <div style={soft}>Nobody today.</div>}
          </div>
          <div>
            <h3 style={heading}>Spoilt for anyone else</h3>
            {spoilt.length ? spoilt.map((name) => <div key={name}><Link to={{ kind: "person", name }}>{name}</Link></div>) : <div style={soft}>Nobody yet. Give it a few nights.</div>}
          </div>
        </section>
      )}

      {h.profiles.some((profile) => profile.allOf) && (
        <section style={leather} aria-label="The full length club">
          <h3 style={heading}>The full length club</h3>
          <div style={{ ...soft, marginBottom: "0.4rem" }}>The women who have taken all of him.</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            {h.profiles.filter((profile) => profile.allOf).map((profile) => <span key={profile.id || profile.name} data-no-translate style={{ border: `1px solid ${GILT}`, borderRadius: "4px", color: PAGE, fontSize: "0.92rem", fontWeight: 700, padding: "0.2rem 0.6rem" }}>{profile.name}{profile.allOf === "yes" ? null : <span style={{ color: GILT, fontWeight: 400 }}>{` ${profile.allOf}`}</span>}</span>)}
          </div>
        </section>
      )}

      <section style={leather} aria-label="His calls">
        <h3 style={heading}>His calls</h3>
        <div style={{ ...soft, marginBottom: "0.5rem" }}>He rings her pussy from afar and they talk dirty about what he is going to do to her. She never knows, and in person she still decides everything.</div>
        {women.length > 0 && (
          <form onSubmit={(event) => { event.preventDefault(); if (who) askAdvisor(`CALL > ${who}`); }} style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.6rem" }}>
            <select value={who} onChange={(event) => setWho(event.target.value)} aria-label="Whose to call" data-no-translate style={{ ...field, flex: "1 1 11rem", width: "auto" }}><option value="">{"—"}</option>{women.map((name) => <option key={name} value={name}>{name}</option>)}</select>
            <button type="submit" disabled={!who} style={{ ...button(true), opacity: who ? 1 : 0.5 }}>Put the call through</button>
          </form>
        )}
        {h.dick.pacts.length === 0 ? <div style={soft}>No calls yet. He is warming up the line.</div> : (
          <div className="ohc-cards">
            {h.dick.pacts.slice().reverse().map((pact) => (
              <div key={pact.name} style={{ ...leather, color: PAGE }} data-oh-pact={pact.status}>
                <div data-no-translate style={{ fontSize: "0.92rem", fontWeight: 800 }}>{pact.nick || pact.name}</div>
                {pact.nick && <div data-no-translate style={{ color: "#bfc5cb", fontSize: "0.86rem" }}>{pact.name}</div>}
                {pact.voice && <div style={{ color: "#bfc5cb", fontSize: "0.86rem", fontStyle: "italic" }}><span data-no-translate>{pact.voice}</span></div>}
                {pact.gives && <div style={{ fontSize: "0.92rem", marginTop: "0.3rem" }}><b>He promised: </b><span data-no-translate>{pact.gives}</span></div>}
                {pact.gets && <div style={{ fontSize: "0.92rem" }}><b>Hers begged for: </b><span data-no-translate>{pact.gets}</span></div>}
                {pact.said && <div data-no-translate style={{ fontSize: "0.92rem", marginTop: "0.25rem" }}>{`“${pact.said}”`}</div>}
                <div style={{ alignItems: "center", borderTop: rule, display: "flex", gap: "0.5rem", justifyContent: "space-between", marginTop: "0.45rem", paddingTop: "0.35rem" }}>
                  <span style={{ background: "rgba(244,241,234,0.08)", borderRadius: "999px", color: STATUS[pact.status][1], fontSize: "0.8rem", fontWeight: 700, padding: "0.1rem 0.45rem" }}>{STATUS[pact.status][0]}</span>
                  {pact.status !== "paid" && <button type="button" onClick={() => askAdvisor(pact.status === "deal" ? `SEX > ${pact.name}` : `CALL > ${pact.name}`)} style={action()}>{pact.status === "deal" ? "Make good on it" : "Call her back"}</button>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div style={{ display: "grid", gap: "0.8rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 18rem), 1fr))" }}>
        <section style={leather} aria-label="What they say about him">
          <h3 style={heading}>What they say about him</h3>
          {h.dick.reviews.length === 0 ? <div style={soft}>No reviews yet. After each night, hers leaves one.</div> : h.dick.reviews.slice().reverse().slice(0, 20).map((review) => (
            <div key={review.name} style={{ borderTop: rule, padding: "0.4rem 0" }} data-oh-review="">
              {review.says && <div data-no-translate style={{ color: PAGE, fontSize: "0.95rem" }}>{`“${review.says}”`}</div>}
              {review.first && <div style={soft}>First sight: <span data-no-translate>{`“${review.first}”`}</span></div>}
              <div data-no-translate style={{ color: GILT, fontSize: "0.86rem", fontWeight: 700 }}>{review.name}{review.date ? `, ${day(review.date)}` : ""}</div>
            </div>
          ))}
        </section>
        {Object.keys(h.bests.records).length > 0 && (
          <section style={leather} aria-label="Personal bests">
            <h3 style={heading}>Personal bests</h3>
            {BESTS.filter(([key]) => h.bests.records[key]).map(([key, label]) => (
              <div key={key} style={{ alignItems: "baseline", borderTop: rule, display: "flex", gap: "0.7rem", padding: "0.35rem 0" }}>
                <span data-no-translate style={{ color: GILT, fontSize: "1.1rem", fontWeight: 900, minWidth: "1.6rem" }}>{h.bests.records[key].count}</span>
                <span style={{ flex: 1 }}><span style={{ color: PAGE, display: "block", fontSize: "0.95rem", fontWeight: 700 }}>{label}</span><span data-no-translate style={soft}>{[h.bests.records[key].with, h.bests.records[key].date && day(h.bests.records[key].date)].filter(Boolean).join(", ")}</span></span>
              </div>
            ))}
          </section>
        )}
        {(h.bets || []).length > 0 && (
          <section style={leather} aria-label="Size bets">
            <h3 style={heading}>Size bets</h3>
            <div style={{ color: PAGE, fontSize: "0.95rem", fontWeight: 700 }}>{`You won ${betScore(h).his}, they won ${betScore(h).hers}`}</div>
            {h.bets.slice().reverse().slice(0, 20).map((bet) => (
              <div key={bet.id} style={{ borderTop: rule, padding: "0.35rem 0" }}>
                <span data-no-translate style={{ color: PAGE, display: "block", fontSize: "0.95rem", fontWeight: 700 }}>{`${bet.name}: ${targetWords(bet.target, h.bedroom.inches)}`}</span>
                <span style={soft}>{bet.won ? "She did it" : "So close"}{bet.paid ? " · settled" : bet.won ? " · you owe her" : " · she owes you"}: <span data-no-translate>{bet.won ? bet.hers : bet.his}</span></span>
              </div>
            ))}
          </section>
        )}
        {h.bests.places.length > 0 && (
          <section style={leather} aria-label="Where it has happened">
            <h3 style={heading}>Where it has happened</h3>
            {[...h.bests.places].sort((a, b) => b.count - a.count).slice(0, 20).map((entry) => (
              <div key={entry.place} style={{ borderTop: rule, display: "flex", gap: "0.7rem", justifyContent: "space-between", padding: "0.35rem 0" }}>
                <span><span data-no-translate style={{ color: PAGE, display: "block", fontSize: "0.95rem", fontWeight: 700 }}>{entry.place}</span><span style={soft}>First with <span data-no-translate>{entry.first}</span></span></span>
                <span data-no-translate style={{ color: GILT, fontWeight: 800 }}>{entry.count}</span>
              </div>
            ))}
          </section>
        )}
        <section style={leather} aria-label="What they want from him">
          <h3 style={heading}>What they want from him</h3>
          {h.forms.filter((entry) => entry.kind === "fantasy").length === 0 ? <div style={soft}>Nothing on the wish list yet. They let things slip in bed.</div> : h.forms.filter((entry) => entry.kind === "fantasy").reverse().slice(0, 20).map((entry) => (
            <div key={entry.id} style={{ borderTop: rule, opacity: entry.status === "done" ? 0.6 : 1, padding: "0.4rem 0" }} data-oh-fantasy={entry.status}>
              <div data-no-translate style={{ color: PAGE, fontSize: "0.95rem" }}>{entry.what}</div>
              <div style={{ alignItems: "center", display: "flex", gap: "0.5rem", justifyContent: "space-between" }}><span data-no-translate style={{ color: GILT, fontSize: "0.86rem", fontWeight: 700 }}>{entry.name}</span>{entry.status === "done" ? <span style={soft}>Done</span> : <button type="button" style={button()} onClick={() => askAdvisor(`SEX > ${entry.name}`)}>Give it to her</button>}</div>
            </div>
          ))}
        </section>
        <section style={leather} aria-label="Titles">
          <h3 style={heading}>Titles</h3>
          {[...h.dick.names].reverse().map((entry) => <div key={entry.name} style={{ padding: "0.2rem 0" }}><span data-no-translate style={{ color: PAGE, fontSize: "0.95rem", fontWeight: 700 }}>{entry.name}</span>{entry.why ? <span data-no-translate style={soft}>{` for ${entry.why}`}</span> : null}</div>)}
          {titles.map((title) => <div key={title.title} style={{ opacity: title.got ? 1 : 0.5, padding: "0.2rem 0" }}><span style={{ color: title.got ? GILT : PAGE, fontSize: "0.95rem", fontWeight: 700 }}>{title.title}</span><span style={soft}>{title.got ? "" : " · next, at "}{title.got ? " · " : ""}{title.why}</span></div>)}
        </section>
      </div>
    </div>
  );
};
