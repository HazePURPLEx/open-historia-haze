/*! Open Historia — his phone's kit: its colours, glyphs, tiles, rows and wallpapers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Part of his phone (phone.jsx), kept apart so each piece stays readable (the review of 2026-12-12).

import React from "react";
import { diffGameDays } from "../../runtime/gameDates.js";
import { shortDay } from "./shortDay.js";
import { RS } from "./rostraLooks.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { PhotoOr } from "./people/FacePhoto.jsx";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";

export const { INK, INK_SOFT, INK_FAINT, LINE, WASH, SCREEN, FONT, ACCENT, ON_ACCENT, EDGE } = RS;
export const FRAME = "#17171a";
export const FRAME_BUTTON = "#2c2c31";
export const BADGE = "#ff3b30";
const WALLPAPER = "#0c1118";

// --- What he has read -----------------------------------------------------------------------
// What he has seen on the phone is kept with the game (runtime/phoneTexts.js `seen`), so every device shows the same.
// It was kept in the browser before; a game that still has it there carries it over into the save once.
const SEEN_KEY = "oh:phone-seen";
export const readLegacySeen = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(SEEN_KEY) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
};
// Saved as a small change to the world; refused while a time skip writes it (it is only what he has seen).
export const saveToPhone = (change) => { if (inSharedGame()) return; void mutateWorldState((world) => ({ ...world, phone: change(world.phone) })).catch(() => null); };

export const text = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

// --- Glyphs -----------------------------------------------------------------------------------
export const stroke = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
export const PhoneDockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.9" {...stroke}>
    <rect x="6" y="2.5" width="12" height="19" rx="2.6" />
    <path d="M10.5 5h3" />
    <path d="M11 18.5h2" />
  </svg>
);
export const BubbleGlyph = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
    <path d="M4 5.5h16v10H10l-4.5 3.5V15.5H4z" fill="currentColor" stroke="none" />
  </svg>
);
export const CoreGlyph = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
    <circle cx="12" cy="12" r="7.5" />
    <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
  </svg>
);
export const BackGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2.2" {...stroke}><path d="M15 5l-7 7 7 7" /></svg>
);
export const PenGlyph = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" strokeWidth="1.9" {...stroke}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>
);
export const CloseGlyph = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" strokeWidth="2.2" {...stroke}><path d="M6 6l12 12M18 6L6 18" /></svg>
);

const Badge = ({ count, edge = SCREEN }) => (count > 0 ? (
  <span data-no-translate style={{ alignItems: "center", background: BADGE, border: `1.5px solid ${edge}`, borderRadius: 999, color: "white", display: "inline-flex", fontSize: ".6rem", fontWeight: 800, height: "1.15rem", justifyContent: "center", minWidth: "1.15rem", padding: "0 0.25rem", position: "absolute", right: "-0.4rem", top: "-0.4rem" }}>
    {count > 99 ? "99+" : count}
  </span>
) : null);

const initialsOf = (name) => text(name).split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]?.toUpperCase() || "").join("") || "?";
const AVATAR_TONES = ["#2563eb", "#059669", "#d97706", "#dc2626", "#0891b2", "#65a30d", "#c2410c", "#0f766e"];
const toneOf = (name) => AVATAR_TONES[[...text(name)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_TONES.length];
export const Avatar = ({ name, size = 2.6 }) => (
  <span aria-hidden="true" data-no-translate style={{ alignItems: "center", background: toneOf(name), borderRadius: "999px", color: "white", display: "inline-flex", flex: "0 0 auto", fontSize: `${size * 0.36}rem`, fontWeight: 800, height: `${size}rem`, justifyContent: "center", width: `${size}rem` }}>
    <PhotoOr name={name}>{initialsOf(name)}</PhotoOr>
  </span>
);

// The day of the week of a game date (2001-01-01 was a Monday), as schedule.js counts it.
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const weekdayOf = (date) => {
  const days = diffGameDays("2001-01-01", date);
  return days === null ? "" : WEEKDAYS[((days % 7) + 7) % 7];
};
export const when = (time) => {
  const day = String(time || "").slice(0, 10);
  return shortDay(day) || "";
};

// --- The apps -----------------------------------------------------------------------------------
export const tileGlyph = (paths) => function TileGlyph() {
  return <svg width="27" height="27" viewBox="0 0 24 24" strokeWidth="1.9" {...stroke}>{paths}</svg>;
};
export const BankGlyph = tileGlyph(<><path d="M3 9.5L12 4l9 5.5" /><path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7" /><path d="M3.5 19.5h17" /></>);
export const ContactsGlyph = tileGlyph(<><circle cx="12" cy="9" r="3.4" /><path d="M5.5 19.5c1.1-3.2 3.6-4.8 6.5-4.8s5.4 1.6 6.5 4.8" /></>);
export const NewsGlyph = tileGlyph(<><rect x="4" y="5" width="16" height="14" rx="1.6" /><path d="M7.5 9h9M7.5 12.5h9M7.5 16h5" /></>);
export const MapsGlyph = tileGlyph(<><path d="M12 21s-6-5.4-6-10.5a6 6 0 0 1 12 0C18 15.6 12 21 12 21z" /><circle cx="12" cy="10.5" r="2.2" /></>);
export const SettingsGlyph = tileGlyph(<><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6" /></>);
// The Calendar's tile shows the game's day, as a phone's does.
export const calendarTile = (day) => function CalendarGlyph() {
  return (
    <span style={{ alignItems: "center", display: "flex", flexDirection: "column", lineHeight: 1 }}>
      <span style={{ color: "#ef4444", fontSize: "0.5rem", fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase" }}>{day.slice(0, 3)}</span>
      <span style={{ color: "#111", fontSize: "1.25rem", fontWeight: 400 }}>{day ? day.split(" ")[1] || "" : ""}</span>
    </span>
  );
};

// Each: key, name, tone (its tile), Glyph. Badges are worked out by the panel.
export const AppTile = ({ app, badge, onOpen, size = 3.3, label = true }) => (
  <button type="button" className="oh-tap" onClick={onOpen} aria-label={badge ? `${app.name}, ${badge} new` : app.name}
    style={{ alignItems: "center", background: "none", border: "none", color: "white", cursor: "pointer", display: "flex", flexDirection: "column", fontFamily: FONT, gap: "0.3rem", padding: 0 }}>
    <span style={{ alignItems: "center", background: app.tone, borderRadius: `${size * 0.27}rem`, boxShadow: "0 2px 8px rgba(0,0,0,0.35), inset 0 0 0 1px rgba(255,255,255,0.08)", display: "inline-flex", height: `${size}rem`, justifyContent: "center", position: "relative", width: `${size}rem` }}>
      <app.Glyph />
      <Badge count={badge} edge={WALLPAPER} />
    </span>
    {label && <span style={{ fontSize: "0.75rem", fontWeight: 600, textShadow: "0 1px 2px rgba(0,0,0,0.6)" }}>{app.name}</span>}
  </button>
);

// (`back`: where its arrow goes, for a page within an app.)
export const AppBar = ({ title, onHome, actions = null, back = "" }) => (
  <div style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", flex: "0 0 auto", gap: "0.4rem", padding: "0.35rem 0.75rem 0.6rem" }}>
    <button type="button" className="oh-tap" onClick={onHome} aria-label={back || "Home screen"} style={{ alignItems: "center", background: "none", border: "none", color: INK_SOFT, cursor: "pointer", display: "inline-flex", fontFamily: FONT, fontSize: "0.78rem", gap: "0.1rem", padding: "0.2rem 0.1rem" }}>
      <BackGlyph /><span>{back || "Home"}</span>
    </button>
    <span style={{ color: INK, flex: 1, fontSize: "1.05rem", fontWeight: 800, textAlign: "center" }}>{title}</span>
    <span style={{ display: "inline-flex", gap: "0.3rem", justifyContent: "flex-end", minWidth: "3.6rem" }}>{actions}</span>
  </div>
);

// --- Bank, Calendar, Contacts, News, Maps, Settings ------------------------------------------------
export const Section = ({ title, children }) => (
  <section style={{ padding: "0.2rem 0 0.6rem" }}>
    {title && <div style={{ color: INK_FAINT, fontSize: "0.75rem", fontWeight: 800, letterSpacing: "0.07em", padding: "0.5rem 0.95rem 0.3rem", textTransform: "uppercase" }}>{title}</div>}
    {children}
  </section>
);
export const Row = ({ left, right, sub, tone }) => (
  <div style={{ alignItems: "baseline", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", padding: "0.5rem 0.95rem" }}>
    <span style={{ display: "flex", flex: 1, flexDirection: "column", minWidth: 0 }}>
      <span data-no-translate style={{ color: INK, fontSize: "0.8rem", overflow: "hidden", textOverflow: "ellipsis" }}>{left}</span>
      {sub && <span data-no-translate style={{ color: INK_FAINT, fontSize: "0.75rem", marginTop: "0.1rem" }}>{sub}</span>}
    </span>
    {right !== undefined && <span data-no-translate style={{ color: tone || INK, flex: "0 0 auto", fontSize: "0.8rem", fontWeight: 700 }}>{right}</span>}
  </div>
);
export const Scroll = ({ children }) => <div className="rostra-scroll" style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>{children}</div>;
export const Empty = ({ children }) => <p style={{ color: INK_FAINT, fontSize: "0.76rem", lineHeight: 1.5, padding: "1rem 0.95rem" }}>{children}</p>;

// His money in the currency of his Fortune stat (£ in "Fate"): a whole number, signed when asked.
// (`pence`: a price, with its pence where it has any.)
export const moneyWith = (cur) => (value, { signed = false, pence = false } = {}) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  const plain = Math.abs(number).toLocaleString("en-GB", pence && !Number.isInteger(number) ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 });
  const sign = number < 0 ? "−" : signed && number > 0 ? "+" : "";
  return `${sign}${cur.prefix}${plain}${cur.suffix}`;
};

export const WALLPAPERS = [
  { key: "night", name: "Night", base: "#0c1118", shapes: ["#123049", "#0f2a2e", "#1b3a5c"] },
  { key: "ember", name: "Ember", base: "#140d0b", shapes: ["#4a1f12", "#2e1a0f", "#6b2d14"] },
  { key: "moss", name: "Moss", base: "#0b130e", shapes: ["#1d3b26", "#12291a", "#2c5236"] },
  { key: "slate", name: "Slate", base: "#121315", shapes: ["#2a2d33", "#1d1f23", "#3a3e46"] },
  { key: "tide", name: "Tide", base: "#081317", shapes: ["#0e3a44", "#0b2a33", "#145160"] },
];
const WALLPAPER_KEY = "oh:phone-wallpaper";
export const readWallpaper = () => {
  try { return WALLPAPERS.find((w) => w.key === localStorage.getItem(WALLPAPER_KEY)) || WALLPAPERS[0]; } catch { return WALLPAPERS[0]; }
};
export const WallpaperShapes = ({ w }) => (
  <>
    <rect width="90" height="190" fill={w.base} />
    <circle cx="78" cy="30" r="46" fill={w.shapes[0]} opacity="0.55" />
    <circle cx="8" cy="150" r="52" fill={w.shapes[1]} opacity="0.6" />
    <circle cx="60" cy="120" r="22" fill={w.shapes[2]} opacity="0.35" />
  </>
);
export const Wallpaper = ({ w }) => (
  <svg aria-hidden="true" viewBox="0 0 90 190" preserveAspectRatio="xMidYMid slice" style={{ height: "100%", inset: 0, position: "absolute", width: "100%" }}>
    <WallpaperShapes w={w} />
  </svg>
);

// --- Forms and cards, shared by the apps that change something --------------------------------------
export const INPUT = { background: WASH, border: `1px solid ${EDGE}`, borderRadius: "0.6rem", boxSizing: "border-box", color: INK, colorScheme: "dark", fontFamily: FONT, fontSize: "0.8rem", padding: "0.45rem 0.6rem", width: "100%" };
export const Labelled = ({ label, children }) => <label style={{ color: INK_FAINT, display: "grid", fontSize: "0.75rem", gap: "0.2rem" }}><span>{label}</span>{children}</label>;
export const Act = ({ children, onClick = undefined, type = "button", tone = "#2563eb", disabled = false, quiet = false, label = undefined }) => (
  <button type={type} className="oh-tap" aria-label={label} disabled={disabled} onClick={onClick}
    style={{ background: quiet ? WASH : tone, border: "none", borderRadius: 999, color: quiet ? INK_SOFT : "white", cursor: disabled ? "default" : "pointer", fontFamily: FONT, fontSize: "0.75rem", fontWeight: 700, opacity: disabled ? 0.5 : 1, padding: "0.42rem 0.85rem" }}>{children}</button>
);
export const Problem = ({ children }) => (children ? <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", lineHeight: 1.4 }}>{children}</div> : null);
export const Form = ({ onSubmit, children }) => <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }} style={{ background: "#14171d", border: `1px solid ${LINE}`, borderRadius: "0.9rem", display: "grid", gap: "0.55rem", margin: "0.6rem 0.8rem", padding: "0.75rem" }}>{children}</form>;
export const Buttons = ({ children }) => <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", justifyContent: "flex-end" }}>{children}</div>;
// (Somebody he came from the card of may not be among `people` yet, whom he hasn't met: they are named all the same, or he would send it without seeing to whom.)
export const PickPerson = ({ people, value, onChange, label = "Who" }) => (
  <Labelled label={label}>
    <select value={value} onChange={(event) => onChange(event.target.value)} style={INPUT}>
      <option value="">Pick someone</option>
      {value && !people.some((person) => person.name === value) && <option value={value} data-no-translate>{value}</option>}
      {people.map((person) => <option key={person.name} value={person.name} data-no-translate>{person.name}</option>)}
    </select>
  </Labelled>
);
// Two or three views of one app.
export const Tabs = ({ tabs, at, onPick }) => (
  <div role="tablist" style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", padding: "0.55rem 0.8rem 0.2rem" }}>
    {tabs.map(([key, label]) => (
      <button key={key} type="button" role="tab" aria-selected={at === key} className="oh-tap" onClick={() => onPick(key)}
        style={{ background: at === key ? "rgba(244,244,245,0.92)" : WASH, border: "none", borderRadius: 999, color: at === key ? "#0b0b0d" : INK_SOFT, cursor: "pointer", flex: "1 1 auto", fontFamily: FONT, fontSize: "0.75rem", fontWeight: 700, padding: "0.38rem 0.5rem", whiteSpace: "nowrap" }}>{label}</button>
    ))}
  </div>
);
