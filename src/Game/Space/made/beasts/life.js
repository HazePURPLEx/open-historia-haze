/*! Open Historia — made worlds: the life of any world: which animals live there, how each behaves, sounds and is studied © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The engine of this folder knows four tempers, not three animals: "flees" (a herd), "calm" (a herd that hardly minds him), "hunts" and "curious". A life is a list of animals with a temper each, and every number of it. Pure.
// The great swamp's are written by hand (swamp.js). `fromCreature` makes the same out of any creature of made/creatures/kinds.js: its numbers come from its temper and its size.
import { clamp } from "../noise.js";
import { BACK, KINDS, LIES, MANY, NEAR, ROAMS, SHARES, STUDY, TAMES } from "./swamp.js";

/** What one sees of each temper: resting, eating, and the one thing only it does (the owner's first rule). */
export const SIGHTS = Object.freeze({ flees: ["rests", "eats", "runs"], calm: ["rests", "eats", "runs"], hunts: ["rests", "eats", "hunts"], curious: ["rests", "eats", "ducks"] });
/** Whether it lives in a herd that grazes. */ export const grazes = (temper) => temper === "flees" || temper === "calm";
// The three written by hand are the measure of their tempers: how long the body of each is, in metres.
const LONG = { walker: 1.55, lurker: 2.15, lampkin: 0.29 }, AS = { flees: "walker", calm: "walker", hunts: "lurker", curious: "lampkin" };
const times = ([a, b], k) => [a * k, b * k];

/** The numbers of a creature of kinds.js's kindOf. `water`: between which depths it stands, or null: on land, where a hunter goes for him by day as well. What is given in `more` holds against what is worked out. */
export const fromCreature = (kind, { water = null, ...more } = {}) => {
  const { body, temper, pace, herd, size } = kind, jelly = body.jelly, like = AS[temper], base = KINDS[like], long = jelly ? size.long / 2.2 : body.L, k = long / LONG[like], big = clamp(k, 0.4, 2.5), hip = jelly ? 0 : body.legs[0].long;
  const is = { ...base, name: kind.name, temper, body, water, wide: Math.max(0.12, body.chest * body.sx), health: Math.round(base.health * clamp(k, 0.3, 3)), turns: kind.turns, pace: { ...base.pace, ...pace }, herd, voice: { like, high: clamp(big ** -0.55, 0.6, 1.7) } };
  if (grazes(temper)) Object.assign(is, { nears: Math.max(1.4, size.long * 0.6), wades: hip * 0.9, pace: { ...is.pace, ridden: [pace.run * 0.55, pace.run * 1.2] }, /** Only one that is big enough bears him. */ rides: hip > 0.8 && body.chest > 0.24 && body.legs.length > 1, ...(temper === "calm" ? { fears: { walking: 3, running: 11 }, hears: 60 } : {}) });
  if (temper === "hunts") Object.assign(is, { harm: Math.round(base.harm * clamp(k, 0.5, 1.6)), kills: Math.round(base.kills * clamp(k, 0.5, 2)), reach: size.long * 0.3 + 1.3, stops: size.long * 0.3 + 0.7, flinches: Math.round(base.flinches * clamp(k, 0.4, 2)), ...(water ? {} : { day: { sees: 24, runningSees: 38, leaves: 1e9 } }) });
  if (temper === "curious") Object.assign(is, { nears: Math.max(1.5, size.long * 0.6), keeps: Math.max(4.5, size.long) });
  return { ...is, ...more };
};
/** A life. `kinds`: { name: as KINDS has them }; `shares`: [[name, how much of all squares]], or none: then all alike; `many`: how many at a home, by day and night, or none: then as large as its herds are; `tames`: which of them can be tamed, or none: all but hunters. */
export const lifeOf = ({ place = "", kinds, shares, many, tames, ...more }) => {
  const names = Object.keys(kinds), herds = Object.fromEntries(names.map((name) => { const [low, high] = kinds[name].herd || [3, 3]; return [name, Math.round((low + high) / 2)]; }));
  return Object.freeze({ place, kinds, shares: shares || names.map((name) => [name, 0.96 / names.length]), many: many || { day: herds, night: herds }, near: NEAR, roams: ROAMS, back: BACK, lies: LIES, ...more,
    study: { ...STUDY, sights: Object.fromEntries(names.map((name) => [name, SIGHTS[kinds[name].temper]])) }, tames: { ...TAMES, kinds: tames || names.filter((name) => kinds[name].temper !== "hunts") } });
};
/** The great swamp's. */
export const SWAMP_LIFE = lifeOf({ place: "p:delta-pavonis:3", kinds: KINDS, shares: SHARES, many: MANY, tames: TAMES.kinds });
