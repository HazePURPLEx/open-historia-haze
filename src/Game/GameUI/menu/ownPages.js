/*! Open Historia — the pages of You and People that have a button of their own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Have another action bar at the bottom and move mirrors, your three lives, powers and your legend there"; "Can we also create love life? and move bedroom, make a scene, lust, memories, family
// there" (the owner, 30 December 2026). In a game played as one person these stand on the second bar and open as windows of their own, out of the lists of You and People: on a computer it is always there (Menu.jsx), and on a phone
// while You, People or one of them is open (OwnBar.jsx). They are the same pages, kept where they were: a link finds them by the names it always had.
import { WINDOWS, openCharacterTab } from "../characterTabs.js";
import { openPeople } from "../personOpen.js";
import { onHisOwn } from "../window/trail.js";

const sheet = (page) => WINDOWS.you[1].find(([key]) => key === page);
const [powers, legend, mirrors, ledgers] = ["powers", "legend", "mirrors", "ledgers"].map(sheet);
export const LOVE_TABS = Object.freeze([["home", "Home and family"], ["memories", "Memories"], ["log", "Lust"], ["bedroom", "The bedroom"], ["scenes", "Make a scene"], ["records", "Settings"]]);
// { key, icon, name, panel, tabs, there }: `panel`: the window it was in; `tabs`: its pages, the first first; `there`: whether this game has it at all.
export const OWN_PAGES = Object.freeze([
  { key: "powers", icon: "bolt", name: powers[1], panel: "you", tabs: powers[2] },
  { key: "legend", icon: "star", name: legend[1], panel: "you", tabs: legend[2] },
  { key: "mirrors", icon: "mirror", name: mirrors[1], panel: "you", tabs: mirrors[2], there: (world) => Array.isArray(world?.household?.mirrors) && world.household.mirrors.length > 0 },
  { key: "ledgers", icon: "masks", name: ledgers[1], panel: "you", tabs: ledgers[2] },
  // ("tree": the family tree, opened from Home and family.)
  { key: "love", icon: "heart", name: "Love life", panel: "people", tabs: [...LOVE_TABS.map(([key]) => key), "tree"] },
]);
export const ownPageOf = (panel, tab) => OWN_PAGES.find((one) => one.panel === panel && one.tabs.includes(tab)) || null;

// The one of them that is open, or null. (`here`: trail.js useWhereHeIs.)
export const ownOpen = (panel, here) => (panel && here?.screen === panel && ownPageOf(panel, here.tab)) || null;

// The page each was left on, while the game is open: each of these, and what is left of You and of People.
const left = {}, FIRST = { you: "overview", people: "circle" };
export const leftOn = (panel, tab) => { left[ownPageOf(panel, tab)?.key || panel] = tab === "tree" ? "home" : tab; };
export const lastPage = (panel) => left[panel] || FIRST[panel];
const open = (panel, tab) => { onHisOwn(); if (panel === "you") openCharacterTab(tab); else openPeople({ tab }); };
export const openOwnPage = ({ key, panel, tabs }) => open(panel, left[key] || tabs[0]);
export const openRestOf = (panel) => open(panel, lastPage(panel));
