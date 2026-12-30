/*! Open Historia — the one Menu button, and every page behind it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's pick of three, 28 December 2026: "A: Clear view". On a computer, in a game played as one person, the picture has the screen: the bar at the bottom, the switch between the maps, the
// tabs of the space card and the buttons at the top left are all in this one list, opened by its button or by Tab. A gold number is how many things wait on a page, and the button has a gold dot
// while anything does. "some of these should be at the bottom of the main interface rather then all hidden", "put advisor / map types to the right side" (the owner, 29 December 2026): the ones used all
// the time stand along the bottom too, his at the left beside Menu, and the maps and the Advisor at the right (Along). (On a phone the bar of six stays: window/BarButton.jsx.)
import React, { useEffect, useRef, useState } from "react";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { openSpace } from "../../Space/openSpace.js";
import { useSeatNow } from "../../Space/seat/useSeat.js";
import { hasCrew, hasShips, peoplesMet, waitsInSpace } from "../../Space/waiting.js";
import { useRoomFor } from "../hudDock.js";
import { useEscape, isTyping } from "../useEscape.js";
import { Icon } from "./icons.jsx";
import { useOffer, useOffers } from "./offers.js";
import { useWhereHeIs } from "../window/trail.js";
import { OWN_PAGES, openOwnPage, openRestOf, ownPageOf } from "./ownPages.js";
import "./menu.css";

const PAGES = [["you", "You", "you"], ["people", "People", "people"], ["business", "Business", "business"], ["power", "Power", "power"], ["science", "Science", "science"], ["actions", "Actions", "plan"]];
// Along the bottom: his pages, and the maps by their keys (MapModeSelector.jsx tells which there are). `WHOLE_REM`: how wide the window has to be for all their names, with a number on three of them.
const HIS = [["you", "You", "you"], ["people", "People", "people"], ["actions", "Actions", "plan"], ["power", "Power", "power"], ["science", "Science", "science"], ["business", "Business", "business"]], MAPS = ["political", "world", "globe", "net", "space"], WHOLE_REM = 103, SHIPS_REM = 7;
// The second bar over his, in the same way: the names of its pages, with his circle of zoom buttons at the other corner.
const OWN_REM = 72, LOVE = OWN_PAGES.find(({ key }) => key === "love");
const SPACE = [["science", "Research", { tree: true }, ""], ["ship", "Fleets", { place: "fleets" }, "fleets"], ["you", "Crew", { place: { page: "crew" } }, "crew"], ["flag", "Countries", { others: true }, "countries"], ["shield", "Factions", { factions: true }, "factions"], ["people", "People", { place: { page: "people" } }, "people"], ["leaf", "Life", { place: { page: "life" } }, "life"], ["alien", "Aliens", { place: "peoples" }, "aliens"]];
const dateOf = (game) => String(game?.gameDate ?? "").slice(0, 10);
const manySaid = (count) => (count > 9 ? "9+" : count);

const Item = ({ icon, name, count = 0, on = false, title, onPress }) => <button type="button" title={title} aria-label={count > 0 ? `${name}, ${count} new` : name} aria-current={on ? "page" : undefined} onClick={onPress}><Icon name={icon} /><span>{name}</span>{count > 0 && <i data-no-translate="" aria-hidden="true">{manySaid(count)}</i>}</button>;

function List({ activePanel, own, onTogglePanel, advisorOpen, onToggleAdvisor, advisorWaits, onSettings, settingsOpen, offers, waits, met, crew, onClose }) {
  const box = useRef(null), pick = (press) => () => { onClose(); press(); }, shut = () => { if (settingsOpen) onSettings(); },
    // (A page that is open stays open: its own × shuts it.)
    toPage = (panel) => pick(() => { shut(); if (activePanel !== panel) onTogglePanel(panel); else if (own?.panel === panel) openRestOf(panel); }), toOwn = (one) => pick(() => { shut(); if (own !== one) openOwnPage(one); }), onMap = (press) => pick(() => { shut(); if (activePanel) onTogglePanel(activePanel); press(); });
  useEscape(onClose);
  useEffect(() => { box.current?.querySelector("button")?.focus({ preventScroll: true }); }, []);
  const onKeyDown = (event) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key], side = { ArrowRight: 1, ArrowLeft: -1 }[event.key]; if (!step && !side) return; event.preventDefault();
    const rows = [...box.current.children].map((one) => [...one.querySelectorAll("button")]), col = rows.findIndex((one) => one.includes(document.activeElement)), row = rows[col]?.indexOf(document.activeElement) ?? 0, to = side ? rows[(col + side + rows.length) % rows.length] : rows[Math.max(0, col)];
    to[side ? Math.min(row, to.length - 1) : (row + step + to.length) % to.length]?.focus();
  };
  return <nav className="oh-menu-list" id="oh-menu-list" aria-label="Menu" ref={box} onKeyDown={onKeyDown}>
    <div><b>Yours</b>
      <Item icon="spark" name="Advisor" count={advisorWaits ? 1 : 0} on={advisorOpen} onPress={pick(() => { if (!advisorOpen) onToggleAdvisor(); })} />
      <Item icon="phone" name="Phone" count={offers.phone || 0} on={activePanel === "social"} onPress={toPage("social")} />
      {PAGES.map(([icon, name, panel]) => <React.Fragment key={panel}><Item icon={icon} name={name} on={activePanel === panel && own?.panel !== panel} onPress={toPage(panel)} />{panel === "people" && <Item icon={LOVE.icon} name={LOVE.name} on={own === LOVE} onPress={toOwn(LOVE)} />}</React.Fragment>)}
      {offers.search && <Item icon="search" name="Search" onPress={pick(offers.search)} />}
    </div>
    <div><b>Maps</b>
      {(offers.maps || []).map(({ key, label, icon, on, count, press }) => <Item key={key} icon={icon} name={label} on={on} count={count} onPress={onMap(press)} />)}
      <Item icon="cog" name="Settings" onPress={pick(onSettings)} />
      {offers.exit && <Item icon="exit" name="Exit game" onPress={pick(offers.exit)} />}
    </div>
    {offers.maps?.some(({ key }) => key === "space") && <div><b>Space</b>
      {SPACE.filter(([, , , key]) => (key !== "aliens" || met) && (key !== "crew" || crew)).map(([icon, name, to, key]) => <Item key={name} icon={icon} name={name} count={waits[key] || 0} onPress={onMap(() => openSpace(to))} />)}
    </div>}
  </nav>;
}

// The two groups along the bottom. A page pressed again shuts, as it did on the old bar; a map shuts whatever page lies over it. (`small`: a picture each, where the names have no room.)
function Along({ activePanel, own, world, onTogglePanel, advisorOpen, onToggleAdvisor, advisorWaits, onSettings, settingsOpen, offers, sign, ships, onPressed }) {
  const small = !useRoomFor(WHOLE_REM + (ships ? SHIPS_REM : 0)), tight = !useRoomFor(OWN_REM), said = (name) => (small ? name : undefined), first = (press) => () => { onPressed(); if (settingsOpen) onSettings(); press(); };
  const maps = (offers.maps || []).filter(({ key }) => MAPS.includes(key));
  // (Pressed on a page with a button of its own, You and People open on what is theirs.)
  const page = (panel) => first(() => { if (own?.panel === panel) openRestOf(panel); else onTogglePanel(panel); });
  return <>
    <nav className="oh-along oh-along-own" aria-label="Pages of your own" data-small={tight ? "" : undefined}>
      {OWN_PAGES.filter(({ there }) => !there || there(world)).map((one) => <Item key={one.key} icon={one.icon} name={one.name} title={tight ? one.name : undefined} on={own === one} onPress={first(() => { if (own === one) onTogglePanel(one.panel); else openOwnPage(one); })} />)}
    </nav>
    <nav className="oh-along" aria-label="Pages" data-small={small ? "" : undefined}>
      <Item icon="phone" name="Phone" title={said("Phone")} count={offers.phone || 0} on={activePanel === "social"} onPress={first(() => onTogglePanel("social"))} />
      {HIS.map(([icon, name, panel]) => <Item key={panel} icon={icon} name={name} title={said(name)} on={activePanel === panel && own?.panel !== panel} onPress={page(panel)} />)}
      {/* (Once he has any: Space/send/ShipsPanel.jsx.) */}
      {ships && <Item icon="ship" name="Ships" title={said("Ships")} on={activePanel === "ships"} onPress={first(() => onTogglePanel("ships"))} />}
    </nav>
    {sign}
    <nav className="oh-along" aria-label="Maps and the Advisor" data-side="right" data-small={small ? "" : undefined}>
      {maps.map(({ key, label, icon, on, count, press }) => <Item key={key} icon={icon} name={label} title={said(label)} on={on} count={count} onPress={first(() => { if (activePanel) onTogglePanel(activePanel); press(); })} />)}
      <Item icon="spark" name="Advisor" title={said("Advisor")} count={advisorWaits ? 1 : 0} on={advisorOpen} onPress={() => { onPressed(); onToggleAdvisor(); }} />
    </nav>
  </>;
}

export function Menu({ activePanel, onTogglePanel, advisorOpen, onToggleAdvisor, advisorWaits, onSettings, settingsOpen = false, sign = null }) {
  useOffer("settings", onSettings);
  const [open, setOpen] = useState(false), all = useRef(null), offers = useOffers(), date = useRuntimeState("game", dateOf) || "", world = useRuntimeState("world", (value) => value), waits = waitsInSpace(world, date), seat = useSeatNow(), mode = seat?.mode || "", here = useWhereHeIs(), own = (activePanel && here?.screen === activePanel && ownPageOf(activePanel, here.tab)) || null;
  // (Tab over his ship or on foot stops time and brings the menus: that is this list. seat/seat.js)
  const [was, setWas] = useState(mode); if (was !== mode) { setWas(mode); setOpen(mode === "menus"); }
  useEffect(() => {
    // (The key goes on doing what it does everywhere else inside a box he types in, and in a window that asks him something. With Shift it always does.)
    const onKey = (event) => { if (event.key !== "Tab" || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey || event.repeat || event.defaultPrevented || ["in", "menus"].includes(mode) || isTyping(event.target) || event.target.closest?.("[role=dialog], dialog, form")) return; event.preventDefault(); setOpen((on) => !on); };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [mode]);
  useEffect(() => { if (!open) return undefined; const away = (event) => { if (!all.current?.contains(event.target)) setOpen(false); }; window.addEventListener("pointerdown", away, true); return () => window.removeEventListener("pointerdown", away, true); }, [open]);
  const any = advisorWaits || offers.phone > 0 || (offers.maps || []).some(({ count }) => count > 0) || Object.values(waits).some((count) => count > 0);
  return <div className="oh-menu" ref={all}>
    {open && <List {...{ activePanel, own, onTogglePanel, advisorOpen, onToggleAdvisor, advisorWaits, onSettings, settingsOpen, offers, waits }} met={peoplesMet(world, date).length > 0} crew={hasCrew(world)} onClose={() => setOpen(false)} />}
    <button type="button" className="oh-menu-button" aria-expanded={open} aria-controls="oh-menu-list" onClick={() => setOpen(!open)}><i><Icon name="menu" />{any && <u role="img" aria-label="Something waits for you" />}</i><span>Menu</span> <kbd>Tab</kbd></button>
    <Along {...{ activePanel, own, world, onTogglePanel, advisorOpen, onToggleAdvisor, advisorWaits, onSettings, settingsOpen, offers, sign }} ships={hasShips(world)} onPressed={() => setOpen(false)} />
  </div>;
}
