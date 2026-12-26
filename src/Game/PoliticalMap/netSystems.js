/*! Open Historia — how the Net's six systems look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Their names, colours and marks, in the order the record has them (docs/integration/the-net/plan.md, "What he can do"). A mark is drawn in a box of
// 24 by 24, by a line and never filled: on the canvas and in the page alike.
import { SYSTEMS } from "../../runtime/net/numbers.js";

const LOOKS = {
  cameras: { name: "Cameras", colour: "#2de2ff", mark: "M2 12c3-5 6.5-7 10-7s7 2 10 7c-3 5-6.5 7-10 7s-7-2-10-7zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0" },
  phones: { name: "Phones", colour: "#2ff28f", mark: "M7 2h10v20h-10zM10.5 18.5h3" },
  banks: { name: "Banks", colour: "#d8ff3a", mark: "M3 9l9-6l9 6zM5.5 9v9M10 9v9M14 9v9M18.5 9v9M3 21h18M4 18h16" },
  power: { name: "Power", colour: "#ff9a2e", mark: "M13.5 2l-8.5 12h6l-1.5 8l9-12.5h-6z" },
  news: { name: "News", colour: "#3f9bff", mark: "M3 9.5v5h4l8 5v-15l-8 5zM18.5 9a4.5 4.5 0 0 1 0 6" },
  military: { name: "Military", colour: "#ff4646", mark: "M12 2l8.5 3v6.5c0 5-3.5 8.5-8.5 10.5c-5-2-8.5-5.5-8.5-10.5v-6.5zM8 9.5l4 2.5l4-2.5M8 14l4 2.5l4-2.5" },
};
export const NET_SYSTEMS = Object.freeze(SYSTEMS.map((key) => Object.freeze({ key, ...LOOKS[key] })));

export const NET_GOLD = "#ffc83d", NET_CHAOS = "#ff7a2e", NET_CAUGHT = "#ff5148";
// Risk: a country by its Notice, in five flat steps, up to the day it catches him.
export const NOTICE_STEPS = Object.freeze([[0, "#ffd866"], [25, "#ffb02e"], [50, "#ff8a2b"], [75, "#ff6636"], [100, NET_CAUGHT]].map(Object.freeze));
export const noticeColour = (notice) => NOTICE_STEPS.findLast(([from]) => (Number(notice) || 0) >= from)?.[1] || NOTICE_STEPS[0][1];
