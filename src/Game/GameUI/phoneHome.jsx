/*! Open Historia — his phone's home cards © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he wants to know at a glance, over his apps: his next plan (or a birthday within the week), his balance and who
// has texted him. Each opens its app. And whom to send a story to, from News.
import React from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { dayWord } from "../../runtime/phoneLife.js";
import { whenInDay } from "../../runtime/schedule.js";
import { AppBar, Avatar, Empty, FONT, INK, INK_FAINT, LINE, Scroll } from "./phoneKit.jsx";

const Card = ({ label, title, sub = "", onClick, tone = "white" }) => (
  <button type="button" className="oh-tap-row" onClick={onClick} style={{ background: "rgba(20,24,31,0.72)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "1rem", color: "white", cursor: "pointer", fontFamily: FONT, minWidth: 0, padding: "0.5rem 0.7rem", textAlign: "left" }}>
    <span style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, opacity: 0.65 }}>{label}</span>
    <span data-no-translate style={{ color: tone, display: "block", fontSize: "0.86rem", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</span>
    {sub && <span data-no-translate style={{ display: "block", fontSize: "0.75rem", opacity: 0.7, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sub}</span>}
  </button>
);
const onDay = (date, today) => dayWord(date, today) || formatGameDateReadable(date, "D MMM");

export const HomeCards = ({ next, birthday, today, balance, unread, unreadCount, onCalendar, onBank, onMessages }) => (
  <div style={{ display: "grid", gap: "0.45rem", padding: "0.4rem 0.7rem 0" }}>
    {next
      ? <Card label="Next plan" title={next.what} sub={[[onDay(next.date, today), whenInDay(next)].filter(Boolean).join(", "), next.with && !next.what.includes(next.with) ? next.with : "", next.where && !next.what.includes(next.where) ? next.where : ""].filter(Boolean).join(" · ")} tone="#93c5fd" onClick={onCalendar} />
      : birthday ? <Card label="Birthday" title={birthday.name} sub={`${onDay(birthday.date, today)}${birthday.turns === null ? "" : ` · turns ${birthday.turns}`}`} tone="#fbbf24" onClick={onCalendar} />
        : <Card label="Next plan" title="Nothing planned" sub="Open your calendar to add something" onClick={onCalendar} />}
    <div style={{ display: "grid", gap: "0.45rem", gridTemplateColumns: balance ? "1fr 1fr" : "1fr" }}>
      {balance && <Card label="Balance" title={balance} onClick={onBank} />}
      <Card label="Messages" title={unreadCount ? `${unreadCount} new` : "All read"} sub={unread.map((entry) => entry.name.split(" ")[0]).slice(0, 3).join(", ")} tone={unreadCount ? "#4ade80" : "white"} onClick={onMessages} />
    </div>
  </div>
);

export const SharePicker = ({ people, title, onPick, onBack }) => (
  <>
    <AppBar title="Send to" onHome={onBack} back="News" />
    <Scroll>
      <div data-no-translate style={{ borderBottom: `1px solid ${LINE}`, color: INK_FAINT, fontSize: "0.75rem", lineHeight: 1.4, padding: "0.7rem 0.95rem" }}>{title}</div>
      {!people.length && <Empty>Nobody to send it to yet.</Empty>}
      {people.map((person) => (
        <button key={person.name} type="button" className="oh-tap-row" onClick={() => onPick(person)} style={{ alignItems: "center", background: "none", border: "none", borderBottom: `1px solid ${LINE}`, color: INK, cursor: "pointer", display: "flex", fontFamily: FONT, gap: "0.6rem", padding: "0.5rem 0.95rem", textAlign: "left", width: "100%" }}>
          <Avatar name={person.name} size={2.1} /><span data-no-translate style={{ fontSize: "0.82rem", fontWeight: 700 }}>{person.name}</span>
        </button>
      ))}
    </Scroll>
  </>
);
