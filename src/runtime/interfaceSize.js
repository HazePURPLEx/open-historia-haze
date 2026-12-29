/*! Open Historia — the interface size © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Settings > General > Display > Interface size: 80%, 90%, 100% or 110% of how
// large the panels, buttons and letters are. The maps, space and the 3D scenes
// are not made smaller or larger: they get the room the panels give up.
//
// In a browser the size is that of the page's root letters. Everything is
// measured in rem by the time it reaches the page (scripts/interface-size.mjs),
// so it all follows, while the page's own pixels stay what they were: a map is
// as sharp as before, and a press lands where it did. Nothing is scaled with
// CSS zoom or a transform, which would move both.
//
// In the desktop app the size is the window's own zoom, the one Ctrl with + and
// - change (electron/zoomKeys.cjs), so there is a single size and the two never
// add up. The app keeps it (/api/desktop/interface-size); the page only asks.
import { useSyncExternalStore } from "react";
import { MAP_SETTING_KEYS, getMapSettingValue, setMapSettingValue } from "./mapSettings.js";

export const INTERFACE_SIZES = Object.freeze([80, 90, 100, 110]);
export const USUAL_SIZE = 100;
// How large 100% is, next to what everything is drawn at: 14 pixels where a rule
// says 16. "the default sizes are too big" (the owner, 2026-12-28: menu/Menu.jsx).
// On a phone, where a finger needs the room, it is the whole of it as it always was.
export const USUAL_SCALE = 0.875;
// No letters smaller than this on the screen, at 100% and up and below it, but for
// those drawn at 10.5 and less: they keep the size they are drawn at.
const LEAST_LETTERS_PX = 11.5, LEAST_LETTERS_SMALL_PX = 10.5;
const CHANGED = "oh:interface-size";
const DESKTOP = "/api/desktop/interface-size";

export const soundInterfaceSize = (value) => {
    const size = Number(value);
    return INTERFACE_SIZES.includes(size) ? size : USUAL_SIZE;
};

// The window's zoom in the desktop app, in percent; null in a browser, and until
// the app has answered.
let desktopSize = null;
const inDesktopApp = () => typeof navigator !== "undefined" && /\bElectron\//.test(navigator.userAgent || "");

export const currentInterfaceSize = () => desktopSize ?? soundInterfaceSize(getMapSettingValue(MAP_SETTING_KEYS.interfaceSize, ""));

// What <html> carries at a size. `zoomed`: the window's zoom does the scaling, so
// the root's letters are only the usual ones, and the smallest letters are seen
// to. (Below 80%, which only the keys reach, letters shrink with the rest.)
// `scale`: what 100% is here, 1 on a phone.
const rounded = (value, by) => Math.round(value * by) / by;
export const rootStyleAt = (size, zoomed = false, scale = USUAL_SCALE) => {
    const zoom = Math.max(size, INTERFACE_SIZES[0]) / 100, all = scale * zoom, letters = zoomed ? scale : (size / 100) * scale;
    const least = size < USUAL_SIZE ? LEAST_LETTERS_SMALL_PX : LEAST_LETTERS_PX;
    return {
        "font-size": letters === 1 ? "" : `${rounded(letters * 100, 1e3)}%`,
        "--oh-letters-keep": all < 1 ? String(rounded(1 / all, 1e4)) : "",
        "--oh-letters-least": all < 1 ? `${rounded(zoomed ? least / zoom : least, 100)}px` : "",
    };
};
const PHONE = "(max-width: 700px)";
const usualScale = () => (globalThis.matchMedia?.(PHONE).matches ? 1 : USUAL_SCALE);

// Everything takes its new size at once, and not over a transition: what
// measures itself next would read a size on the way. (With Reduce motion on, the
// stylesheet gives everything a very short one.)
const atOnce = () => {
    const sheet = document.createElement("style");
    sheet.textContent = "*, *::before, *::after { transition: none !important; }";
    document.head.append(sheet);
    return sheet;
};

const draw = (size, zoomed) => {
    const root = globalThis.document?.documentElement;
    if (!root) return;
    const changes = Object.entries(rootStyleAt(size, zoomed, usualScale())).filter(([name, value]) => root.style.getPropertyValue(name) !== value);
    if (!changes.length) return;
    const still = atOnce();
    for (const [name, value] of changes) {
        if (value) root.style.setProperty(name, value);
        else root.style.removeProperty(name);
    }
    void getComputedStyle(root).fontSize;
    window.dispatchEvent(new Event(CHANGED));
    // What measures itself (the Advisor's drawer, the bar, the rows at the top)
    // does so again as it does for a window of another size.
    if (!zoomed) window.dispatchEvent(new Event("resize"));
    setTimeout(() => still.remove(), 250);
};

const heard = (told) => {
    if (!told?.supported || !(Number(told.size) > 0)) return false;
    const had = desktopSize;
    desktopSize = Math.round(Number(told.size));
    draw(desktopSize, true);
    if (had !== desktopSize) window.dispatchEvent(new Event(CHANGED));
    return true;
};
const ask = (init) => fetch(DESKTOP, init).then((answer) => (answer.ok ? answer.json() : null)).then(heard).catch(() => false);

export const setInterfaceSize = (value) => {
    const size = soundInterfaceSize(value);
    if (desktopSize !== null) return ask({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ size }) });
    setMapSettingValue(MAP_SETTING_KEYS.interfaceSize, size === USUAL_SIZE ? "" : String(size));
    draw(size, false);
    return Promise.resolve(true);
};

// Before the first picture (main.jsx). A phone or a tablet has no such setting.
export const installInterfaceSize = () => {
    if (typeof window === "undefined" || import.meta.env?.VITE_OH_NATIVE) return;
    const own = () => { if (desktopSize === null) draw(currentInterfaceSize(), false); };
    if (inDesktopApp()) {
        // (An app without the window's side of this scales as a browser does.)
        ask().then((answered) => { if (!answered) own(); });
        // Ctrl with + or - changes the page's width, so it is read again.
        window.addEventListener("resize", () => { if (desktopSize !== null) ask(); });
    } else own();
    globalThis.matchMedia?.(PHONE).addEventListener?.("change", () => draw(currentInterfaceSize(), desktopSize !== null));
    // Changed in another tab.
    window.addEventListener("storage", (event) => { if (event.key === MAP_SETTING_KEYS.interfaceSize) { setMapSettingValue(event.key, event.newValue || ""); own(); } });
};

// A length worked out in code, at the interface's size: `px` is what it is at
// 100%. (One written in a style follows by itself.)
export const sized = (px) => {
    if (typeof document === "undefined" || typeof getComputedStyle !== "function") return px;
    return (px * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)) / 16;
};

const subscribe = (tell) => {
    window.addEventListener(CHANGED, tell);
    window.addEventListener("mapSettings:updated", tell);
    return () => { window.removeEventListener(CHANGED, tell); window.removeEventListener("mapSettings:updated", tell); };
};
export const useInterfaceSize = () => useSyncExternalStore(subscribe, currentInterfaceSize, () => USUAL_SIZE);
// Whether the window's own zoom is the size (the desktop app).
export const sizeIsTheWindows = () => desktopSize !== null;
