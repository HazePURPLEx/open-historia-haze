/*! Open Historia — a bug report, filled in, on our own GitHub © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Help › Report a Bug opens GitHub's own page for a new issue with this in it. The player reads it, writes what happened and sends it there:
// nothing is sent from here, and the game holds no key to GitHub (docs/integration/bug-reports/README.md).
//
// The repository is public, so only what is named below goes in: never a person, a country played, a game's own name, anything of its story, a
// file's address, a log or a key. Which screen he is on is told by fixed names alone, as a spot (window/trail.js) also holds who is on it.
import { REPORT_BUG_URL } from "./communityLinks.js";

// What the team finds them by (`[Bug] in:title`). Not a label: GitHub answers an address with one with "not found" for anybody who may not set
// labels in the repository, which is every player.
export const BUG_TITLE = "[Bug] ";
const MOST = 80;

// i18n-ignore-start: the report is read by the team, in English.
const SCREENS = Object.freeze({
  you: "You", people: "People", business: "Business", power: "Power", plan: "Actions", actions: "Actions", science: "Science", history: "Events", social: "Phone",
  chat: "Chats", laws: "Laws", government: "Government", notifications: "Notifications",
});
const MAPS = Object.freeze({ political: "Political", world: "Atlas", globe: "Globe", net: "The Net", diplomatic: "Diplomatic" });
// Of these screens the page is one of a few of the game's own. (On You and Business it can be a company's.)
const PAGED = Object.freeze({ people: "tab", power: "tab", plan: "tab", science: "tab", social: "app" });
const SPOT_SCREENS = Object.freeze({ social: "phone" });

// Where the player is: `panel`, the one open from the bar; `spot`, whereHeIs().now; `drawer`, the one at the side; `space`; `mapMode`.
export const screenOf = ({ panel = "", spot = null, drawer = "", space = false, mapMode = "" } = {}) => {
  const page = Object.hasOwn(PAGED, panel) && spot?.screen === (SPOT_SCREENS[panel] || panel) ? String(spot[PAGED[panel]] || "") : "";
  const open = Object.hasOwn(SCREENS, panel) ? `${SCREENS[panel]}${/^[a-z]{2,20}$/i.test(page) ? ` (${page})` : ""}` : "";
  const map = space ? "Space" : `Map${Object.hasOwn(MAPS, mapMode) ? ` (${MAPS[mapMode]})` : ""}`;
  return [open, drawer, map].filter(Boolean).join(", over ");
};

// "Windows, Firefox 146": of the browser's own line, no more than that.
export const systemOf = (agent = "") => {
  const text = String(agent);
  const system = [["Android", /Android/], ["iPhone or iPad", /iPhone|iPad/], ["Windows", /Windows/], ["Mac", /Mac OS X|Macintosh/], ["ChromeOS", /CrOS/], ["Linux", /Linux/]].find(([, sign]) => sign.test(text))?.[0] || "";
  const [name, version] = [["Electron", /Electron\/(\d+)/], ["Edge", /Edg\/(\d+)/], ["Opera", /OPR\/(\d+)/], ["Firefox", /Firefox\/(\d+)/], ["Chrome", /Chrome\/(\d+)/], ["Safari", /Version\/(\d+).*Safari/]]
    .map(([each, sign]) => [each, sign.exec(text)?.[1]]).find(([, found]) => found) || [];
  return { system: system || "Not known", browser: name && name !== "Electron" ? `${name} ${version}` : "" };
};

const CHANNELS = Object.freeze({ stable: "Desktop app", beta: "Desktop app, beta", multiplayer: "Desktop app, multiplayer", test: "Test client" });
// `kind`: GET /api/app-kind (server/appKind.js); `made`: build.json, written beside the build (vite.config.ts); `env`: import.meta.env.
export const appOf = ({ env = {}, kind = null } = {}) => {
  if (env.VITE_OH_NATIVE) return "Android app";
  if (env.VITE_OH_WEB) return "Website";
  return kind?.app === "desktop" ? CHANNELS[kind.channel] || CHANNELS.stable : "Local copy";
};
export const versionOf = ({ env = {}, kind = null, made = null } = {}) => {
  const commit = /^[0-9a-f]{7,40}$/.test(made?.commit || "") ? made.commit.slice(0, 9) : "", day = /^\d{4}-\d\d-\d\d$/.test(made?.day || "") ? made.day : "";
  const build = /^\d{1,20}$/.test(String(kind?.build || env.VITE_APP_BUILD || "")) ? String(kind?.build || env.VITE_APP_BUILD) : "";
  return [commit, day && `of ${day}`, build && `build ${build}`].filter(Boolean).join(", ").replace(", of ", " of ") || (env.DEV ? "Development run" : "Not known");
};

// A scenario's name is somebody's own writing: one line of plain text, that names nobody on GitHub and is no link.
const plain = (text) => String(text ?? "").replace(/[\s`]+/g, " ").trim().slice(0, MOST);
const coded = (text) => (plain(text) ? `\`${plain(text)}\`` : "None open");

export const bugReportBody = ({ app = "", version = "", agent = "", scenario = "", date = "", screen = "" } = {}) => {
  const { system, browser } = systemOf(agent);
  return [
    "**What happened?**", "", "", "",
    "**What should have happened?**", "", "", "",
    "A picture helps: drag it in here. Everybody can read this page, so leave out anything private.", "",
    "---",
    "Filled in by the game:", "",
    `- Version: ${version || "Not known"}`,
    `- Played in: ${[app, browser].filter(Boolean).join(", ") || "Not known"}`,
    `- System: ${system}`,
    `- Scenario: ${coded(scenario)}`,
    `- Game date: ${/^-?\d{1,6}-\d\d-\d\d$/.test(date) ? date : "Not known"}`,
    `- Screen: ${screen || "Not known"}`,
  ].join("\n");
};
// i18n-ignore-end

// The address of the new issue, or "" where there is nowhere to report to.
export const bugReportUrl = (report = {}, base = REPORT_BUG_URL) => (base ? `${base}?title=${encodeURIComponent(BUG_TITLE)}&body=${encodeURIComponent(bugReportBody(report))}` : "");

const answer = async (fetchImpl, address) => {
  try {
    const reply = await fetchImpl(address, { cache: "no-store" });
    return reply?.ok && /json/.test(reply.headers?.get?.("content-type") || "") ? await reply.json() : null;
  } catch {
    return null;
  }
};
// What has to be asked for: from this computer (or the website's own files), once a page. Never throws; what isn't known is left out.
let asked = null;
export const readBuild = ({ env = {}, fetchImpl = (...args) => fetch(...args) } = {}) => (asked ??= Promise.all([
  answer(fetchImpl, `${env.BASE_URL || "/"}build.json`),
  env.VITE_OH_WEB ? null : answer(fetchImpl, "/api/app-kind"),
]).then(([made, kind]) => ({ app: appOf({ env, kind }), version: versionOf({ env, kind, made }) })));
export const forgetBuild = () => { asked = null; };
