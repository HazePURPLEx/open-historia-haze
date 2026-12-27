/*! Open Historia — who is up there with him, one person at a time © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For their card, and for a text or a call with them. By his days up there (schedule.js), with the Earth stopped or not. Pure.
import { upThere } from "../../schedule.js";
import { TOLD } from "./dials.js";

const fold = (value) => String(value ?? "").trim().toLowerCase();
// Where somebody is with him on a day, or "" where they are not up there with him.
export const thereWithHim = (world, date, name) => { const there = upThere(world, date); return there?.with.some((one) => fold(one) === fold(name)) ? there.where : ""; };
// The same for whoever writes as them, after the line that says where he is: without it they would answer from their home on the Earth. (Off until the owner has seen it: dials.js.)
export const togetherSaid = (world, date, name, on = TOLD.together) => (on && thereWithHim(world, date, name) ? ", and you are there with him" : "");
