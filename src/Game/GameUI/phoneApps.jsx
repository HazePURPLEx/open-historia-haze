/*! Open Historia — his phone's apps: Bank, Calendar, Contacts, News, Maps, Settings © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Part of his phone (phone.jsx), kept apart so each piece stays readable (the review of 2026-12-12).

import React, { useState } from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { yearlyMoney } from "../../runtime/character.js";
import { RostraMark } from "./social.jsx";
import { TEXT_OFTEN_LEVELS } from "../../runtime/phoneTexts.js";
import { AppBar, Avatar, BankGlyph, BubbleGlyph, ContactsGlyph, Empty, FONT, INK, INK_FAINT, INK_SOFT, LINE, MapsGlyph, NewsGlyph, Row, Scroll, Section, SettingsGlyph, WALLPAPERS, WASH, Wallpaper, WallpaperShapes, stroke, text, tileGlyph, weekdayOf } from "./phoneKit.jsx";

export const APPS = [
  { key: "messages", name: "Messages", tone: "#16a34a", Glyph: BubbleGlyph },
  { key: "rostra", name: "Rostra", tone: "#0b0b0d", Glyph: () => <RostraMark size={30} />, needsRostra: true },
  { key: "bank", name: "Bank", tone: "#0f766e", Glyph: BankGlyph },
  { key: "calendar", name: "Calendar", tone: "#f8fafc", Glyph: null },
  { key: "contacts", name: "Contacts", tone: "#64748b", Glyph: ContactsGlyph },
  { key: "news", name: "News", tone: "#b91c1c", Glyph: NewsGlyph },
  { key: "maps", name: "Maps", tone: "#2563eb", Glyph: MapsGlyph },
  { key: "settings", name: "Settings", tone: "#3f3f46", Glyph: SettingsGlyph },
  { key: "character", name: "Character", tone: "#a16207", Glyph: tileGlyph(<><circle cx="12" cy="8" r="3.4" /><path d="M5 20c.8-4 3.6-6.2 7-6.2s6.2 2.2 7 6.2" /><path d="M16.5 4.5l2 2" /></>) },
];

export const BankApp = ({ fortune, sheet, fmt, onHome, player = "" }) => {
  // All of it, as the Character screen counts it: rent and bills, salaries from his companies.
  const { in: income, out: costs, tax } = yearlyMoney(sheet, player);
  const monthly = (income - costs) / 12;
  const lasts = fortune !== null && monthly < 0 ? fortune / -monthly : null;
  const runway = fortune === null ? "" : monthly >= 0 ? "Money in covers money out." : lasts < 1 ? "At this rate your money runs out within a month." : `At this rate your money lasts about ${Math.floor(lasts)} month${Math.floor(lasts) === 1 ? "" : "s"}.`;
  return (
    <>
      <AppBar title="Bank" onHome={onHome} />
      <Scroll>
        <div style={{ padding: "1rem 0.95rem 0.6rem" }}>
          <div style={{ color: INK_FAINT, fontSize: "0.7rem" }}>Balance</div>
          <div data-no-translate style={{ color: INK, fontSize: "1.9rem", fontWeight: 800, letterSpacing: "-0.01em" }}>{fortune === null ? "—" : fmt(fortune)}</div>
          {runway && <div style={{ color: lasts !== null && lasts < 3 ? "#f87171" : INK_SOFT, fontSize: "0.74rem", marginTop: "0.25rem" }}>{runway}</div>}
          {/* The cash on him, apart from the bank (runtime/character.js cash). */}
          <div style={{ color: INK_SOFT, fontSize: "0.78rem", marginTop: "0.35rem" }}>On you: <span data-no-translate style={{ color: INK, fontWeight: 700 }}>{fmt(sheet.cash || 0)}</span> in cash</div>
        </div>
        <Section title="Each year">
          <Row left="Coming in (jobs, businesses)" right={fmt(income)} tone="#4ade80" />
          <Row left="Going out (living costs, upkeep, tax)" right={fmt(-costs)} tone="#f87171" />
          {tax > 0 && <Row left="of which income tax" right={fmt(-tax)} tone="#f87171" />}
          <Row left="Each month, all told" right={fmt(Math.round(monthly), { signed: true })} tone={monthly < 0 ? "#f87171" : "#4ade80"} />
        </Section>
        <Section title="Money in and out">
          {sheet.ledger.filter((line) => !line.cash).length === 0 && <Empty>Nothing yet.</Empty>}
          {/* The bank's own statement: cash in and out of his wallet is not on it. */}
          {[...sheet.ledger].filter((line) => !line.cash).reverse().slice(0, 40).map((line, index) => (
            <Row key={`${line.date}${index}`} left={line.text} sub={formatGameDateReadable(line.date, "D MMM YYYY") || line.date} right={fmt(line.amount, { signed: true })} tone={line.amount < 0 ? "#f87171" : "#4ade80"} />
          ))}
        </Section>
      </Scroll>
    </>
  );
};

const KIND_WORDS = { work: "Work", appearance: "Appearance", routine: "Routine", plan: "Planned" };
export const CalendarApp = ({ week, onHome }) => (
  <>
    <AppBar title="Calendar" onHome={onHome} />
    <Scroll>
      {week.length === 0 && <Empty>Nothing on your schedule.</Empty>}
      {week.map((day, index) => (
        <Section key={day.date} title={`${index === 0 ? "Today · " : index === 1 ? "Tomorrow · " : ""}${weekdayOf(day.date)} ${formatGameDateReadable(day.date, "D MMM")}`}>
          {day.where && <Row left={day.away ? `Away: ${day.where}` : `In ${day.where}`} />}
          {day.items.map((item) => <Row key={item.id || item.what} left={item.what} sub={[KIND_WORDS[item.kind], item.where, item.with && `with ${item.with}`].filter(Boolean).join(" · ")} />)}
          {!day.items.length && !day.away && <Row left="Nothing planned" />}
        </Section>
      ))}
    </Scroll>
  </>
);

export const ContactsApp = ({ household, circle, onMessage, onHome }) => {
  const [find, setFind] = useState("");
  // Everyone once, by what they are to him (runtime/circle.js STAGES), else by what they do for him.
  const said = (p) => ({ name: p.name, title: p.title || p.role, gone: p.status === "dead" });
  const at = (...stages) => circle.people.filter((p) => stages.includes(p.stage)).map(said);
  const rest = circle.people.filter((p) => !p.stage || p.stage === "met");
  const carded = new Set(circle.people.map((p) => p.name.toLowerCase()));
  const groups = [
    ["Wives", at("wife")],
    ["Girlfriends", at("girlfriend")],
    ["Dating", at("dating")],
    ["Talking", at("talking")],
    ["Family and friends", at("family", "friend")],
    ["Inner circle", rest.filter((p) => p.group === "circle").map(said)],
    ["Secret", rest.filter((p) => p.group === "secret").map(said)],
    ["People", rest.filter((p) => p.group === "people").map(said)],
    ["Exes", at("ex")],
    ["Contacts", [...household.brides, ...household.girlfriends, ...household.contacts].filter((p) => !carded.has(p.name.toLowerCase())).map((p) => ({ ...p, title: p.job || p.met || p.status }))],
  ];
  const wanted = find.trim().toLocaleLowerCase();
  const shown = groups.map(([title, people]) => [title, people.filter((p) => !wanted || p.name.toLocaleLowerCase().includes(wanted))]).filter(([, people]) => people.length);
  return (
    <>
      <AppBar title="Contacts" onHome={onHome} />
      <div style={{ padding: "0.5rem 0.8rem" }}>
        <input value={find} onChange={(event) => setFind(event.target.value)} placeholder="Search" aria-label="Search contacts"
          style={{ background: WASH, border: "none", borderRadius: "0.6rem", boxSizing: "border-box", color: INK, fontFamily: FONT, fontSize: "0.8rem", padding: "0.45rem 0.7rem", width: "100%" }} />
      </div>
      <Scroll>
        {!shown.length && <Empty>{wanted ? "Nobody by that name." : "Nobody yet. People you meet are added as the story goes."}</Empty>}
        {shown.map(([title, people]) => (
          <Section key={title} title={title}>
            {people.map((person) => (
              <div key={`${title}${person.name}`} style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", padding: "0.5rem 0.95rem" }}>
                <Avatar name={person.name} size={2.2} />
                <span style={{ display: "flex", flex: 1, flexDirection: "column", minWidth: 0 }}>
                  <span data-no-translate style={{ color: INK, fontSize: "0.82rem", fontWeight: 700 }}>{person.name}</span>
                  {(person.title || person.role) && <span data-no-translate style={{ color: INK_FAINT, fontSize: "0.68rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{[person.title, person.role].filter(Boolean).join(" · ")}</span>}
                </span>
                {person.gone ? <span style={{ color: INK_FAINT, fontSize: "0.68rem" }}>Passed away</span> : <button type="button" className="oh-tap" onClick={() => onMessage(person)} aria-label={`Text ${person.name}`} title="Text"
                  style={{ alignItems: "center", background: "#16a34a", border: "none", borderRadius: 999, color: "white", cursor: "pointer", display: "inline-flex", height: "1.9rem", justifyContent: "center", width: "1.9rem" }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v10H10l-4.5 3.5V15.5H4z" fill="currentColor" /></svg>
                </button>}
              </div>
            ))}
          </Section>
        ))}
      </Scroll>
    </>
  );
};

export const NewsApp = ({ events, onHome }) => {
  const sorted = [...events].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 60);
  return (
    <>
      <AppBar title="News" onHome={onHome} />
      <Scroll>
        {!sorted.length && <Empty>No news yet. Each time skip brings the headlines.</Empty>}
        {sorted.map((event) => (
          <article key={event.id} style={{ borderBottom: `1px solid ${LINE}`, padding: "0.7rem 0.95rem" }}>
            <div data-no-translate style={{ color: INK_FAINT, fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>{formatGameDateReadable(event.date, "D MMMM YYYY") || event.date}</div>
            <div data-no-translate style={{ color: INK, fontSize: "0.88rem", fontWeight: 800, lineHeight: 1.3, marginTop: "0.15rem" }}>{event.title}</div>
            {event.description && <div data-no-translate style={{ color: INK_SOFT, display: "-webkit-box", fontSize: "0.74rem", lineHeight: 1.45, marginTop: "0.25rem", overflow: "hidden", WebkitBoxOrient: "vertical", WebkitLineClamp: 4 }}>{event.description}</div>}
          </article>
        ))}
      </Scroll>
    </>
  );
};

// His places: where he is today, his home, and every place his schedule takes him, with what happens there. Each
// opens on the game's own map (search.jsx answers "oh:show-place"), which closes the phone so the map is seen.
export const showPlaceOnMap = (query, near = "") => {
  if (typeof window === "undefined" || !String(query ?? "").trim()) return;
  window.dispatchEvent(new CustomEvent("oh:show-place", { detail: { query: String(query).trim(), near: String(near ?? "").trim() } }));
};

const PinButton = ({ label, onClick }) => (
  <button type="button" className="oh-tap" onClick={onClick} aria-label={label} title={label}
    style={{ alignItems: "center", background: "#2563eb", border: "none", borderRadius: 999, color: "white", cursor: "pointer", display: "inline-flex", flex: "0 0 auto", height: "1.9rem", justifyContent: "center", width: "1.9rem" }}>
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c-3.6 0-6.5 2.8-6.5 6.4 0 4.6 6.5 12.6 6.5 12.6s6.5-8 6.5-12.6c0-3.6-2.9-6.4-6.5-6.4zm0 9a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z" fill="currentColor" /></svg>
  </button>
);

export const MapsApp = ({ home, today, schedule, onHome, onShow }) => {
  const places = new Map();
  const add = (name, note) => {
    const key = text(name).toLocaleLowerCase();
    if (!key) return;
    const entry = places.get(key) || { name: text(name), notes: [] };
    if (note && !entry.notes.includes(note)) entry.notes.push(note);
    places.set(key, entry);
  };
  if (home) add(home, "Home");
  for (const entry of schedule.entries.filter((e) => e.active)) {
    if (entry.kind === "place") add(entry.what, `Stays here ${entry.every}`);
    else if (entry.where) add(entry.where, `${entry.what} (${entry.every})`);
  }
  if (today) add(today, "");
  const list = [...places.values()];
  const near = text(today) || text(home);
  const show = (name) => { showPlaceOnMap(name, near); onShow?.(); };
  return (
    <>
      <AppBar title="Maps" onHome={onHome} />
      <Scroll>
        {near && (
          <div style={{ padding: "0.6rem 0.8rem 0.2rem" }}>
            <button type="button" className="oh-tap" onClick={() => show(near)}
              style={{ alignItems: "center", background: "#1b2330", border: `1px solid ${LINE}`, borderRadius: "0.8rem", color: INK, cursor: "pointer", display: "flex", fontFamily: FONT, gap: "0.7rem", padding: "0.8rem 0.9rem", textAlign: "left", width: "100%" }}>
              <span style={{ alignItems: "center", background: "#38bdf8", borderRadius: 999, color: "#0b0f15", display: "inline-flex", flex: "0 0 auto", height: "2.2rem", justifyContent: "center", width: "2.2rem" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c-3.6 0-6.5 2.8-6.5 6.4 0 4.6 6.5 12.6 6.5 12.6s6.5-8 6.5-12.6c0-3.6-2.9-6.4-6.5-6.4zm0 9a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z" fill="currentColor" /></svg>
              </span>
              <span style={{ display: "flex", flex: 1, flexDirection: "column", minWidth: 0 }}>
                <span style={{ fontSize: "0.86rem", fontWeight: 800 }}>Show where you are</span>
                <span data-no-translate style={{ color: INK_FAINT, fontSize: "0.7rem" }}>{near}</span>
              </span>
            </button>
          </div>
        )}
        <Section title="Your places">
          {!list.length && <Empty>No places yet. Your home and the places on your schedule show here.</Empty>}
          {list.map((place) => (
            <div key={place.name} style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", padding: "0.5rem 0.95rem" }}>
              <span style={{ display: "flex", flex: 1, flexDirection: "column", minWidth: 0 }}>
                <span data-no-translate style={{ color: INK, fontSize: "0.82rem", fontWeight: 700 }}>{place.name}</span>
                {place.notes.length > 0 && <span data-no-translate style={{ color: INK_FAINT, fontSize: "0.68rem" }}>{place.notes.join(" · ")}</span>}
              </span>
              <PinButton label={`Show ${place.name} on the map`} onClick={() => show(place.name)} />
            </div>
          ))}
        </Section>
      </Scroll>
    </>
  );
};

// The phone's look: a wallpaper of his choosing, kept in the browser.
const OFTEN_WORDS = { often: "Often", sometimes: "Sometimes", rarely: "Rarely", never: "Never" };
export const SettingsApp = ({ wallpaper, onWallpaper, often, onOften, onHome }) => (
  <>
    <AppBar title="Settings" onHome={onHome} />
    <Scroll>
      <Section title="People text you">
        <div role="radiogroup" aria-label="How often people text you" style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", padding: "0.3rem 0.95rem 0.2rem" }}>
          {TEXT_OFTEN_LEVELS.map((level) => (
            <button key={level} type="button" role="radio" aria-checked={often === level} className="oh-tap" onClick={() => onOften(level)}
              style={{ background: often === level ? "#16a34a" : WASH, border: "none", borderRadius: 999, color: often === level ? "white" : INK_SOFT, cursor: "pointer", fontFamily: FONT, fontSize: "0.74rem", fontWeight: 700, padding: "0.35rem 0.75rem" }}>
              {OFTEN_WORDS[level]}
            </button>
          ))}
        </div>
        <p style={{ color: INK_FAINT, fontSize: "0.68rem", lineHeight: 1.45, margin: "0.3rem 0.95rem 0" }}>How often your family, friends, partners and people from work or school text you first while you play. Each text is one request to your AI.</p>
      </Section>
      <Section title="Wallpaper">
        <div style={{ display: "grid", gap: "0.6rem", gridTemplateColumns: "repeat(3, 1fr)", padding: "0.3rem 0.95rem" }}>
          {WALLPAPERS.map((w) => (
            <button key={w.key} type="button" className="oh-tap" onClick={() => onWallpaper(w)} aria-pressed={wallpaper.key === w.key}
              style={{ background: "none", border: "none", color: INK, cursor: "pointer", display: "flex", flexDirection: "column", fontFamily: FONT, gap: "0.3rem", padding: 0 }}>
              <svg viewBox="0 0 90 190" style={{ border: `2px solid ${wallpaper.key === w.key ? "#38bdf8" : "transparent"}`, borderRadius: "0.6rem", display: "block", width: "100%" }} aria-hidden="true">
                <WallpaperShapes w={w} />
              </svg>
              <span style={{ fontSize: "0.68rem" }}>{w.name}</span>
            </button>
          ))}
        </div>
      </Section>
    </Scroll>
  </>
);
