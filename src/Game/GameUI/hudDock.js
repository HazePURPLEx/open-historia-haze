/*! Open Historia — the bottom-left launcher dock's geometry, in one place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The dock is the rounded pill at the bottom left holding the launchers: Chat,
// Actions (with Projects & Operations as its second tab) and Rostra, the social
// network, in the slot Projects had until 2026-11-02, and Notifications at the end.
// The future Institutions launcher belongs between Chat and Actions (no Beta placeholder).
// Its width is a function of how many there
// are, and the Search control sits just to the right of it.
//
// That width used to be a literal in chat.jsx and a second literal in
// search.jsx, with a comment asking the next person to keep them in step. They
// drifted when Projects was added, and again when a Dossier launcher was (since
// removed: documents now reach the player through diplomacy, spies and events),
// and that time Search ended up sitting ON TOP of the new button. So the number
// lives here and both files derive from it: a launcher added or removed moves
// Search on its own.

import { useSyncExternalStore } from "react";
import { isFeatureEnabled, useActiveFeatures } from "../../runtime/gameFeatures.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { keepsHousehold } from "../../runtime/household.js";
import { keepsCharacter, showsCharacter } from "../../runtime/character.js";
import { keepsCircle } from "../../runtime/circle.js";
import { keepsGovernment } from "../../runtime/government.js";
import { keepsPerson } from "../../runtime/person.js";
import { sized } from "../../runtime/interfaceSize.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";

// The pill itself.
export const DOCK_BOTTOM_REM = 0.5;
export const DOCK_LEFT_REM = 0.5;
export const DOCK_HEIGHT_REM = 4;
// One launcher, and the gap to the next.
export const DOCK_BUTTON_REM = 3.3;
export const DOCK_GAP_REM = 0.75;
// The pill's own slack around them.
const DOCK_SLACK_REM = 0.65;

// Laws (laws.jsx) stands after Rostra: the country's laws, proclaimed and repealed.
// And You and Business (character.jsx), in a game that keeps the player's character sheet (runtime/character.js).
// And People (people/PeopleScreen.jsx), where the Household and the Inner Circle stood, in a game that keeps either or the character sheet; on
// a phone too, in a game played as one person.
// And Government (government.jsx), after Laws, in a game that keeps any institution (runtime/government.js).
// And Power (power/PowerScreen.jsx) in place of Laws and Government, in a game played as one person.
// And Science (science/ScienceScreen.jsx), on every desktop dock, and on a phone in a game played as one person.
// (There the Actions button is gone: its Actions are on Plan, and its Projects on Science.)
// And Plan (plan/PlanScreen.jsx), where the Week Planner stood, wherever the player's own screens are; on a phone too, in a game played as one
// person.
export const DOCK_LAUNCHERS = ["chat", "actions", "social", "laws", "government", "you", "people", "business", "power", "plan", "science", "notifications"];
export const DOCK_MOBILE_GAP_REM = 0.15;

// The launchers a game shows: Rostra only while its feature is on
// (server/gameFeatures.js socialMedia), and the dock as wide as what it holds.
// Laws stands in the dock on wider screens only: a fifth button leaves no room
// for Search beside the dock on a 320px phone.
export const dockLaunchers = ({ social = true, laws = true, government = false, actions = true, character = false, people = false, plan = false, science = laws, power = false, diplomacy = true } = {}) =>
    DOCK_LAUNCHERS.filter((launcher) => (diplomacy || (launcher !== "chat" && launcher !== "notifications")) && (launcher !== "social" || social) && (launcher !== "actions" || actions) && (launcher !== "laws" || laws) && (launcher !== "government" || government) && (launcher !== "power" || power) && ((launcher !== "you" && launcher !== "business") || character) && (launcher !== "people" || people) && (launcher !== "plan" || plan) && (launcher !== "science" || science));

// Where he is one person his phone holds every conversation, and there is no Diplomacy panel and no bell beside it ("just
// disable the diplomacy screen all together so it only uses the phone", HazePURPLEx, 2026-12-16; runtime/phoneChats.js).
// Not in a shared game, whose texts are not on the phone yet.
export const usesPhoneForChats = (world) => keepsPerson(world) && !inSharedGame();

// The bar of six (window/BarButton.jsx), in a game played as one person: the Advisor, the phone, and You · People · Actions · Power · Science · Business (the owner's order, 30 December 2026), with
// their names where the window is wide enough for them beside Search and the map's own switch. On a phone the six are the whole width of the bottom.
export const BAR_SCREENS = Object.freeze(["you", "people", "plan", "power", "science", "business"]);
export const BAR_WIDTH_REM = 44;
export const BAR_SMALL_REM = 30;
const BAR_NAMES_FROM = 1040;
// Search beside it, with the gaps before and after.
const BAR_SEARCH_REM = 3.2;
// How much of the window a drawer on the right has (main.jsx: the Advisor's): the bar gives up its names where they would lie over it, with
// Search on the very box he writes in, and the drawer goes no wider than the bar without them leaves (`barRoomRem`).
let drawer = 0;
const drawerTells = new Set();
export const noteRightDrawer = (px) => { const now = Math.max(0, Number(px) || 0); if (now === drawer) return; drawer = now; for (const tell of [...drawerTells]) tell(); };
export const barRoomRem = (named = false) => tidy(DOCK_LEFT_REM + (named ? BAR_WIDTH_REM : BAR_SMALL_REM) + BAR_SEARCH_REM);
export const namesFit = () => typeof window === "undefined" || !window.innerWidth || (window.innerWidth >= sized(BAR_NAMES_FROM) && (!drawer || window.innerWidth - drawer >= sized(barRoomRem(true) * 16)));
// Whether so many rem fit beside the drawer (the buttons along the bottom: menu/Menu.jsx).
export const useRoomFor = (rem) => useSyncExternalStore(onWidth, () => window.innerWidth - drawer >= sized(rem * 16), () => true);
export const drawerWidth = () => drawer;
export const onWidth = (tell) => {
    window.addEventListener("resize", tell);
    drawerTells.add(tell);
    return () => { window.removeEventListener("resize", tell); drawerTells.delete(tell); };
};

// Whether the dock shows the Government: a game with any institution.
export const showsGovernment = (world) => keepsGovernment(world);

// Whether the dock shows the Inner Circle: a game with anyone on it, or one that keeps the character sheet.
export const showsCircle = (world) => keepsCircle(world) || keepsCharacter(world);

// Sums of tenths are not exact in floating point (0.65 + 3 × 4.05 is
// 12.799999999999999); the styles get them rounded to the thousandth.
const tidy = (value) => Math.round(value * 1000) / 1000;

export const dockWidthRem = (buttons = DOCK_LAUNCHERS.length, gap = DOCK_GAP_REM) =>
    tidy(DOCK_SLACK_REM + buttons * (DOCK_BUTTON_REM + gap));

export const DOCK_WIDTH_REM = dockWidthRem();
export const DOCK_WIDTH = `${DOCK_WIDTH_REM}rem`;

// Where anything beside the dock begins.
export const DOCK_RIGHT_EDGE_REM = tidy(DOCK_LEFT_REM + DOCK_WIDTH_REM);
export const BESIDE_DOCK_LEFT = `${tidy(DOCK_RIGHT_EDGE_REM + 0.5)}rem`;

// The war room's button (main.jsx) stands beside the dock, as tall as the pill,
// while the player's troops are on a battlefield; Search then begins beyond it.
export const WAR_ROOM_BUTTON_REM = DOCK_HEIGHT_REM;
export const BESIDE_WAR_ROOM_LEFT = `${tidy(DOCK_RIGHT_EDGE_REM + 0.5 + WAR_ROOM_BUTTON_REM + 0.5)}rem`;

// The same for a dock of `buttons` launchers: the constants above are a full
// dock's.
export const dockGeometry = (buttons = DOCK_LAUNCHERS.length, gap = DOCK_GAP_REM, width = dockWidthRem(buttons, gap)) => {
    const rightEdge = tidy(DOCK_LEFT_REM + width);
    return {
        width: `${width}rem`,
        gap: `${gap}rem`,
        besideDockLeft: `${tidy(rightEdge + 0.5)}rem`,
        besideWarRoomLeft: `${tidy(rightEdge + 0.5 + WAR_ROOM_BUTTON_REM + 0.5)}rem`,
    };
};

// The running game's dock: which launchers, how wide, and where what stands
// beside it begins. The dock (chat.jsx), Search and the war room's button all
// read it, so switching Rostra off closes the gap it would leave.
export const useDockGeometry = () => {
    const features = useActiveFeatures();
    const social = isFeatureEnabled(features, "socialMedia");
    // The player's own screens in every game (the Personal screens feature), not only once their records exist.
    const personal = isFeatureEnabled(features, "personalScreens");
    const mobile = useIsMobile();
    const household = useRuntimeState("world", keepsHousehold);
    const character = useRuntimeState("world", showsCharacter);
    const circle = useRuntimeState("world", showsCircle);
    const government = useRuntimeState("world", showsGovernment);
    // A one-person game (runtime/person.js keepsPerson, e.g. "Fate") has his phone in Rostra's place (phone.jsx), and
    // has it whether or not the network itself is on ("Replace the rostra", HazePURPLEx, 2026-12-12).
    const phone = useRuntimeState("world", keepsPerson);
    const diplomacy = !useRuntimeState("world", usesPhoneForChats);
    // ("One Power button on the bar replaces Government and Laws": politics-rework/plan.md, which he said yes to on 2026-12-22.)
    const power = useRuntimeState("world", usesPhoneForChats);
    const named = useSyncExternalStore(onWidth, namesFit, () => true);
    const wide = useSyncExternalStore(onWidth, windowRem, () => 24);
    // (Played as one person, the bar of six.)
    if (power) return { launchers: ["advisor", "social", ...BAR_SCREENS], bar: true, small: !mobile && !named, phone, rostra: social, ...dockGeometry(8, 0, mobile ? 0 : named ? BAR_WIDTH_REM : BAR_SMALL_REM) };
    const all = dockLaunchers({ diplomacy, social: social || phone, character: character || personal, people: household || circle || personal, plan: character || personal, government: government || personal });
    if (!mobile) return { launchers: all, more: [], bar: false, small: false, phone, rostra: social, ...dockGeometry(all.length) };
    const { launchers, more } = phoneDock(all);
    return { launchers, more, bar: false, small: false, phone, rostra: social, ...dockGeometry(launchers.length + 1, DOCK_MOBILE_GAP_REM, phoneDockRem(launchers.length + 1, wide)) };
};

// A phone's dock in a country's game: four windows on it, and the rest of what a computer's has behind More (window/MoreButton.jsx). Its buttons
// are a little narrower where five of them would leave no room for Search beside it.
const ON_A_PHONE = ["chat", "actions", "social", "notifications"];
export const phoneDock = (all) => ({ launchers: all.filter((one) => ON_A_PHONE.includes(one)), more: all.filter((one) => !ON_A_PHONE.includes(one)) });
const windowRem = () => Math.round((window.innerWidth / sized(16)) * 10) / 10;
export const phoneDockRem = (buttons, wide) => tidy(Math.min(dockWidthRem(buttons, DOCK_MOBILE_GAP_REM), wide - DOCK_LEFT_REM - 0.5 - BAR_SEARCH_REM - 0.5));

// The bottom edge of the launcher BUTTONS, not of the pill: a smaller control
// beside them looks deliberate when it lines up with the buttons, and looks
// like a mistake when it lines up with nothing.
export const DOCK_BUTTON_BOTTOM_REM = tidy(DOCK_BOTTOM_REM + (DOCK_HEIGHT_REM - DOCK_BUTTON_REM) / 2);
export const DOCK_BUTTON_BOTTOM = `${DOCK_BUTTON_BOTTOM_REM}rem`;
