/*! Open Historia — a colony in words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a district would bring, why it does more on one plot than on another, and which he is shown first: from colony.js's sums. Pure.
import { districtOf } from "../../runtime/space/age/districts.js";
import { landGround } from "../../runtime/space/age/lands.js";
import { GOODS } from "../../runtime/space/age/spots.js";
import { creditSaid } from "./spaceView.js";

const count = (value) => Math.round(value).toLocaleString("en-GB");
// (From ten million in words: a homeworld's are ten figures long.)
export const manySaid = (n) => (n >= 1e9 ? `${(Math.floor(n / 1e7) / 100).toLocaleString("en-GB")} billion` : n >= 1e7 ? `${(Math.floor(n / 1e5) / 10).toLocaleString("en-GB")} million` : count(n));
export const peopleSaid = (n) => (n === 1 ? "1 person" : `${manySaid(n)} people`);
export const lowerName = (what) => districtOf(what)?.name.toLowerCase() || "";
// The metal something he builds takes (economy.js metalFor): what is in store, and what the rest of it costs.
export const metalSaid = ({ loads, has, price }) => (!loads ? "None: it digs its own" : has >= loads - 0.05 ? `${count(loads)} ${loads < 1.5 ? "load" : "loads"}, all in store` : has >= 0.5 ? `${count(loads)} loads: ${count(has)} in store, the rest from the Earth for ${creditSaid(price)} of that` : `${count(Math.max(1, loads))} ${loads < 1.5 ? "load" : "loads"} from the Earth, ${creditSaid(price)} of that`);
// Each of what it brings, the most telling first; or what it is for, where there is nobody there yet for it to tell.
export const gainSaid = (gain, what) => {
  const all = [], some = Math.round(gain.come), more = Math.round(gain.born);
  if (gain.room > 0) all.push(`Room for ${count(gain.room)} more people`);
  if (gain.makes > 500) all.push(`Makes ${creditSaid(gain.makes)} more a month`);
  if (gain.costs < -500) all.push(`Costs ${creditSaid(-gain.costs)} less a month from the Earth`);
  for (const { good, more: loads } of gain.goods || []) all.push(`${loads < 10 ? Math.round(loads * 10) / 10 : count(loads)} more ${good.toLowerCase()} a month`);
  if (some > 0) all.push(`${some === 1 ? "1 more person comes" : `${count(some)} more people come`} each month`);
  if (more > 0) all.push(`${more === 1 ? "1 more child" : `${count(more)} more children`} each month`);
  if (gain.soldiers > 0) all.push(`${count(gain.soldiers)} soldiers`);
  if (gain.cheaper > 0.005) all.push(`Building here costs ${Math.round(gain.cheaper * 100)}% less`);
  const tells = all.length > 0;
  if (gain.others > 0) all.push(gain.others === 1 ? "One district beside it does more" : `${count(gain.others)} districts beside it do more`);
  return ["lab", "shipyard", "port", "air"].includes(what) || !tells ? [districtOf(what).does.replace(/\.$/, ""), ...all] : all;
};
// Why this plot is a good one for it: [], or a line for each.
export const whySaid = (would, what) => [
  ...(would.beside.length ? [`Beside ${/^[aeiou]/.test(lowerName(would.beside[0])) ? "an" : "a"} ${lowerName(would.beside[0]).replace(/^homes$/, "home")}, it does a quarter more`] : []),
  ...(would.power ? ["Power beside it: a quarter more"] : []),
  ...(would.ground ? [`Good ground for it, with ${Object.values(GOODS).find((one) => one.what === what).says}: a quarter more`] : []),
];
export const firstSaid = (first, left) => (!first ? "" : first.why === "full" ? (left > 0 ? `Homes are what it needs: there is room for only ${count(left)} more.` : left < 0 ? "Homes are what it needs." : "Homes are what it needs: it is full.") : first.why === "room" ? "Homes: it takes many more to be the next size." : first.why === "swap" ? `${districtOf(first.what).name}: there isn't enough of what it makes, and too much of what stands here.` : first.why === "lacks" ? `It has no ${lowerName(first.what)} yet.` : `${districtOf(first.what).name}: it would do the most here.`);
export const daysOf = (n) => (n <= 1 ? "tomorrow" : `in ${count(n)} days`);
// The ground it stands on, { seed, near }: the same for a base and for the colony it becomes. (One from before there were lands keeps the ground it had, with nothing beside it.)
export const groundOf = (colony) => (colony.land ? landGround(colony.place, colony.land) : { seed: [...`${colony.place}:${colony.base || colony.id}`].reduce((sum, one) => (sum * 31 + one.charCodeAt(0)) % 9973, 7), near: "" });
