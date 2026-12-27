/*! Open Historia — opening what is his from the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A row on a province's card about something of his (runtime/regions/his/hisPlaces.js) opens the page that has it; a press on the thing itself
// (lifeMarks.js) that very home, car or business on its page (BUGS.md B-125; docs/integration/one-map/plan.md).
import { companyKey, ventureKey } from "../GameUI/business/keys.js";
import { openCharacterTab } from "../GameUI/characterTabs.js";
import { openPower } from "../GameUI/power/openPower.js";
import { openSpace } from "../Space/openSpace.js";
import { openPeople, openPersonPage } from "../GameUI/personOpen.js";

const TABS = Object.freeze({ properties: "properties", possessions: "possessions", business: "corporation", study: "work", robots: "robots" });
export const openHis = ({ open, name, kind = "" }) => {
  // (A business its own page, not the list.)
  if (TABS[open]) openCharacterTab(TABS[open], kind === "business" ? name : "");
  else if (open === "power") openPower({ tab: "standing" });
  else if (open === "space") openSpace({ place: "orbit" });
  else if (open === "circle") openPersonPage(name);
  else if (open === "household") openPeople({ tab: "followers" });
};

// Goes to one card on the page that is opening, once it is there: `data-thing` on it is the record's id (GameUI/characterScreen.jsx). Not found, the page is open at its top.
const WAIT_MS = 4000;
const bringToCard = (id) => {
  const till = performance.now() + WAIT_MS, look = () => {
    const card = document.querySelector(`[data-thing="${CSS.escape(id)}"]`);
    if (!card) { if (performance.now() < till) requestAnimationFrame(look); return; }
    card.tabIndex = -1;
    card.scrollIntoView({ block: "center" });
    card.focus({ preventScroll: true });
    // (Marked while it is the one he came for: a browser shows no ring round what a press of the mouse led to, and there can be dozens of cards.)
    card.style.outline = "3px solid #ffc04a";
    card.addEventListener("blur", () => { card.style.outline = ""; }, { once: true });
  };
  requestAnimationFrame(look);
};
const PERSON = new Set(["circle", "friend", "agent", "people"]);
// Where a thing on the map is opened: { person }, or { tab, one, card } of his sheet, `card` the record's id; { place } in Space for his launch site and his port; null for a structure, which has no page.
export const pageOfThing = ({ kind, id = "", name, venture = false }) => {
  if (PERSON.has(kind)) return { person: name };
  if (kind === "launch" || kind === "port") return { place: "orbit" };
  if (kind === "structure") return null;
  if (kind === "robot") return { tab: "robots", one: "", card: "" };
  if (kind === "business") return { tab: "corporation", one: venture && id ? ventureKey(id) : companyKey(name), card: "" };
  if (kind === "study" || kind === "job") return { tab: "work", one: "", card: "" };
  return { tab: kind === "home" ? "properties" : "possessions", one: "", card: id };
};
// Whether it had a page to open.
export const openLife = (row) => {
  const page = pageOfThing(row);
  if (!page) return false;
  if (page.place) openSpace(page); else if (page.person) openPersonPage(page.person); else openCharacterTab(page.tab, page.one);
  if (page.card) bringToCard(page.card);
  return true;
};
