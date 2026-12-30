/*! Open Historia — his phone's apps: News, Maps, Settings, and the list of them all © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Part of his phone (phone.jsx), kept apart so each piece stays readable (the review of 2026-12-12).

import React, { useState } from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { RostraMark } from "./social.jsx";
import { TEXT_OFTEN_LEVELS } from "../../runtime/phoneTexts.js";
import { Link } from "./window/Link.jsx";
import { goTo } from "./window/trail.js";
import { openSpace } from "../Space/openSpace.js";
import { AppBar, BankGlyph, BubbleGlyph, ContactsGlyph, Empty, FONT, INK, INK_FAINT, INK_SOFT, LINE, MapsGlyph, NewsGlyph, Scroll, Section, SettingsGlyph, Tabs, WALLPAPERS, WASH, WallpaperShapes, text, tileGlyph } from "./phoneKit.jsx";

export const APPS = [
  { key: "messages", name: "Messages", tone: "#16a34a", Glyph: BubbleGlyph },
  { key: "rostra", name: "Rostra", tone: "#0b0b0d", Glyph: () => <RostraMark size={30} />, needsRostra: true },
  { key: "bank", name: "Bank", tone: "#0f766e", Glyph: BankGlyph },
  { key: "calendar", name: "Calendar", tone: "#f8fafc", Glyph: null },
  { key: "contacts", name: "Contacts", tone: "#64748b", Glyph: ContactsGlyph },
  { key: "news", name: "News", tone: "#b91c1c", Glyph: NewsGlyph },
  { key: "maps", name: "Maps", tone: "#2563eb", Glyph: MapsGlyph },
  { key: "business", name: "Business", tone: "#1d4ed8", Glyph: tileGlyph(<><rect x="3.5" y="7.5" width="17" height="12" rx="1.8" /><path d="M9 7.5V5.2h6v2.3M3.5 12.5h17M12 11.3v2.4" /></>) },
  { key: "shop", name: "Shop", tone: "#b45309", Glyph: tileGlyph(<><path d="M5 8.500h14l-1 11H6z" /><path d="M8.800 8.500V7a3.200 3.200 0 0 1 6.400 0v1.500" /></>) },
  { key: "gifts", name: "Gifts", tone: "#be185d", Glyph: tileGlyph(<><rect x="4" y="9" width="16" height="11" rx="1.2" /><path d="M3.2 9h17.6M12 9v11M12 9c-2.8 0-5-1-5-2.8C7 4.9 8 4.2 9 4.2c1.700 0 3 2.300 3 4.800zM12 9c2.800 0 5-1 5-2.800 0-1.300-1-2-2-2-1.700 0-3 2.300-3 4.800z" /></>) },
  { key: "memories", name: "Memories", tone: "#0e7490", Glyph: tileGlyph(<><rect x="3.5" y="5" width="17" height="14" rx="1.8" /><circle cx="9" cy="10" r="1.600" /><path d="M4 17l4.500-4 3 2.600 3.500-3.600 5 5" /></>) },
  { key: "dating", name: "Dating", tone: "#9f1239", Glyph: tileGlyph(<path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z" />) },
  { key: "settings", name: "Settings", tone: "#3f3f46", Glyph: SettingsGlyph },
  { key: "you", name: "You", tone: "#a16207", Glyph: tileGlyph(<><circle cx="12" cy="8" r="3.4" /><path d="M5 20c.8-4 3.6-6.2 7-6.2s6.2 2.2 7 6.2" /><path d="M16.5 4.5l2 2" /></>) },
];

// The world's headlines, and those about him and his companies (phoneLife.js storiesAboutHim). Any of them can be sent to
// someone: their conversation opens with it written, for him to change and send.
export const NewsApp = ({ events, about, onShare, onHome }) => {
  const [at, setAt] = useState("world");
  const sorted = [...(at === "you" ? about : events)].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 60);
  return (
    <>
      <AppBar title="News" onHome={onHome} />
      <Tabs at={at} onPick={setAt} tabs={[["world", "World"], ["you", "About you"]]} />
      <Scroll>
        {!sorted.length && <Empty>{at === "you" ? "Nothing about you or your companies yet." : "No news yet. Each time skip brings the headlines."}</Empty>}
        {sorted.map((event) => (
          <article key={event.id} style={{ borderBottom: `1px solid ${LINE}`, padding: "0.7rem 0.95rem" }}>
            <div style={{ alignItems: "center", display: "flex" }}>
              <span data-no-translate style={{ color: INK_FAINT, flex: 1, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>{formatGameDateReadable(event.date, "D MMMM YYYY") || event.date}</span>
              <button type="button" className="oh-tap" onClick={() => onShare(event)} style={{ background: "none", border: "none", color: "#7dd3fc", cursor: "pointer", fontFamily: FONT, fontSize: "0.75rem", fontWeight: 700, padding: "0.1rem 0.2rem" }}>Share</button>
            </div>
            <div style={{ color: INK, fontSize: "0.9rem", fontWeight: 800, lineHeight: 1.3, marginTop: "0.15rem" }}><Link to={{ kind: "event", id: event.id, name: event.title }}>{event.title}</Link></div>
            {event.description && <div data-no-translate style={{ color: INK_SOFT, display: "-webkit-box", fontSize: "0.75rem", lineHeight: 1.45, marginTop: "0.25rem", overflow: "hidden", WebkitBoxOrient: "vertical", WebkitLineClamp: 4 }}>{event.description}</div>}
          </article>
        ))}
      </Scroll>
    </>
  );
};

// His places: where he is today, his home, and every place his schedule takes him, with what happens there. Each
// opens on the game's own map (search.jsx answers "oh:show-place"), which closes the phone so the map is seen.
// `province`: its id on the Political map, which opens it there.
export const showPlaceOnMap = (query, near = "", province = "") => {
  if (typeof window === "undefined" || !String(query ?? "").trim()) return;
  window.dispatchEvent(new CustomEvent("oh:show-place", { detail: { query: String(query).trim(), near: String(near ?? "").trim(), province: String(province ?? "") } }));
};

const PinButton = ({ label, onClick }) => (
  <button type="button" className="oh-tap" onClick={onClick} aria-label={label} title={label}
    style={{ alignItems: "center", background: "#2563eb", border: "none", borderRadius: 999, color: "white", cursor: "pointer", display: "inline-flex", flex: "0 0 auto", height: "1.9rem", justifyContent: "center", width: "1.9rem" }}>
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c-3.6 0-6.5 2.8-6.5 6.4 0 4.6 6.5 12.6 6.5 12.6s6.5-8 6.5-12.6c0-3.6-2.9-6.4-6.5-6.4zm0 9a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z" fill="currentColor" /></svg>
  </button>
);

const PLACE_PARTS = [["plan", "Where you're meeting people"], ["home", "Home"], ["property", "Your properties"], ["business", "Your businesses"], ["regular", "Your regular places"]];
// `up`: where he is on another world or on his way to one (Space/findHim.js), or null. The map of space shows him there, and places on the Earth are looked for
// round his home.
export const MapsApp = ({ home, today, places, up = null, onHome, onShow }) => {
  const here = text(today) || text(home), near = up ? text(home) : here;
  // (The phone is put away first: a province's card closes whatever covers a small screen, and putting it away after that opened it again.)
  // (By the trail, so that Back is these places again.)
  // The map he looks at stays the one it is, the World map as well.
  const show = (name, at = near, province = "") => { if (!goTo({ screen: "map" })) onShow?.(); showPlaceOnMap(name, at, province); };
  return (
    <>
      <AppBar title="Maps" onHome={onHome} />
      <Scroll>
        {here && (
          <div style={{ padding: "0.6rem 0.8rem 0.2rem" }}>
            <button type="button" className="oh-tap" onClick={() => { if (!up) return show(near); onShow?.(); openSpace({ place: up }); }}
              style={{ alignItems: "center", background: "#1b2330", border: `1px solid ${LINE}`, borderRadius: "0.8rem", color: INK, cursor: "pointer", display: "flex", fontFamily: FONT, gap: "0.7rem", padding: "0.8rem 0.9rem", textAlign: "left", width: "100%" }}>
              <span style={{ alignItems: "center", background: "#38bdf8", borderRadius: 999, color: "#0b0f15", display: "inline-flex", flex: "0 0 auto", height: "2.2rem", justifyContent: "center", width: "2.2rem" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c-3.6 0-6.5 2.8-6.5 6.4 0 4.6 6.5 12.6 6.5 12.6s6.5-8 6.5-12.6c0-3.6-2.9-6.4-6.5-6.4zm0 9a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z" fill="currentColor" /></svg>
              </span>
              <span style={{ display: "flex", flex: 1, flexDirection: "column", minWidth: 0 }}>
                <span style={{ fontSize: "0.86rem", fontWeight: 800 }}>Show where you are</span>
                <span data-no-translate style={{ color: INK_FAINT, fontSize: "0.75rem" }}>{here}</span>
              </span>
            </button>
          </div>
        )}
        {!places.length && <Empty>No places yet. Your home, properties, businesses and the places on your schedule show here.</Empty>}
        {PLACE_PARTS.map(([kind, title]) => [title, places.filter((place) => place.kind === kind)]).filter(([, here]) => here.length).map(([title, here]) => (
          <Section key={title} title={title}>
            {here.map((place) => (
              <div key={`${place.name}${place.what}`} style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", padding: "0.5rem 0.95rem" }}>
                <span style={{ display: "flex", flex: 1, flexDirection: "column", minWidth: 0 }}>
                  <span data-no-translate style={{ color: INK, fontSize: "0.82rem", fontWeight: 700 }}>{place.name}</span>
                  {place.what && place.kind !== "home" && <span data-no-translate style={{ color: INK_FAINT, fontSize: "0.75rem" }}>{place.what}</span>}
                </span>
                <PinButton label={`Show ${place.name} on the map`} onClick={() => show(place.name, place.near, place.province)} />
              </div>
            ))}
          </Section>
        ))}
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
              style={{ background: often === level ? "#16a34a" : WASH, border: "none", borderRadius: 999, color: often === level ? "white" : INK_SOFT, cursor: "pointer", fontFamily: FONT, fontSize: "0.75rem", fontWeight: 700, padding: "0.35rem 0.75rem" }}>
              {OFTEN_WORDS[level]}
            </button>
          ))}
        </div>
        <p style={{ color: INK_FAINT, fontSize: "0.75rem", lineHeight: 1.45, margin: "0.3rem 0.95rem 0" }}>How often your family, friends, partners and people from work or school text you first while you play. Each text is one request to your AI.</p>
      </Section>
      <Section title="Wallpaper">
        <div style={{ display: "grid", gap: "0.6rem", gridTemplateColumns: "repeat(3, 1fr)", padding: "0.3rem 0.95rem" }}>
          {WALLPAPERS.map((w) => (
            <button key={w.key} type="button" className="oh-tap" onClick={() => onWallpaper(w)} aria-pressed={wallpaper.key === w.key}
              style={{ background: "none", border: "none", color: INK, cursor: "pointer", display: "flex", flexDirection: "column", fontFamily: FONT, gap: "0.3rem", padding: 0 }}>
              <svg viewBox="0 0 90 190" style={{ border: `2px solid ${wallpaper.key === w.key ? "#38bdf8" : "transparent"}`, borderRadius: "0.6rem", display: "block", width: "100%" }} aria-hidden="true">
                <WallpaperShapes w={w} />
              </svg>
              <span style={{ fontSize: "0.75rem" }}>{w.name}</span>
            </button>
          ))}
        </div>
      </Section>
    </Scroll>
  </>
);
