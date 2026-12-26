/*! Open Historia — what the AI is told of the Net © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/plan.md, "By chat, and what the AI is sent".) How to write a line for it (byChat.js), and one short line for each country he
// is in. With nothing held, only how to write the line. That nobody finds out what he does there until a country has caught him is a rule of his own,
// for his Rules & AI page, and isn't said here. Pure.
import { countryNow } from "../countryNow.js";
import { daySaid, and } from "./kept.js";
import { SYSTEMS, USES } from "./numbers.js";
import { netOn, ordinaryDays, serversOf } from "./program.js";

const MOST = 12; // countries told in full, those where most is going on first; the rest are counted
const NAMED = 3; // names said of what a control is pointed at
// i18n-ignore: the model's own data and instructions, never shown.
const some = (names) => (names.length > NAMED ? `${names.slice(0, NAMED).join(", ")} and ${names.length - NAMED} more` : and(names));
const AT = { banks: (names) => `${names} frozen`, cameras: (names) => `blank in ${names}`, power: (names) => `no light in ${names}`, news: (names) => `for: ${names}` };
const whole = (systems) => (systems.length === SYSTEMS.length ? "all six" : and(systems));
const countryTold = (one, name, date) => {
  const by = (use) => SYSTEMS.filter((system) => one.held[system] === use), parts = USES.filter((use) => by(use).length).map((use) => `${use} of ${whole(by(use).map((system) => (one.at?.[system]?.length && AT[system] ? `${system} (${AT[system](some(one.at[system]))})` : system)))}`);
  if (by("").length) parts.push(`${whole(by(""))} held, not used`);
  if (one.coming.length) parts.push(`breaking into ${whole(one.coming.map(({ system }) => system))}, in by ${daySaid(one.coming.map(({ done }) => done).sort().at(-1), date)}`);
  const caught = one.caught && (one.caught.how === "hold" ? "It knows somebody is in, and his servers hold it off." : one.caught.how === "quiet" ? "It is looking for whoever was in, and he has gone quiet." : `It caught him on ${daySaid(one.caught.since, date)} and takes back its ${one.caught.system} on ${daySaid(one.caught.on, date)}.`);
  return `${name}: ${parts.join("; ") || "nothing now"}. Notice ${Math.floor(one.notice)} of 100.${caught ? ` ${caught}` : ""}${one.claimed ? " He has said it was him." : ""}`;
};
const weight = (one) => (one.caught ? 100 : 0) + (one.coming.length ? 50 : 0) + Object.values(one.held).filter(Boolean).length;
const countriesTold = (world, net, date) => {
  const rows = net.countries.map((one) => [one, countryNow(world, one.name)]).filter(([one, name]) => name && (Object.keys(one.held).length || one.coming.length || one.caught)).sort(([a], [b]) => weight(b) - weight(a));
  return [...rows.slice(0, MOST).map(([one, name]) => countryTold(one, name, date)), ...(rows.length > MOST ? [`And in ${rows.length - MOST} more.`] : [])];
};
const HEAD = "[The Net] His AIs and servers break into countries' cameras, phones, banks, power, news and military.";
const PARTS = "do: take, control, siphon, chaos or stop | where: <country> | what: <of those six, or all> | at: <control only: who is frozen; cities dark or blank; for, against or a vote's side> | claimed (he says it was him)";
const ANSWERS = "To one that caught him: do: hold, quiet or let go.";
const COUNTED = "The game counts what it brings: no other line for it.";
const chased = (net) => net.countries.some((one) => one.caught);

// For the chief Advisor.
export const advisorNetBlock = (world, { date = "", player = "" } = {}) => {
  const net = netOn(world, date, { player }).net, { has, busy } = serversOf(world, net), days = ordinaryDays(world);
  return [HEAD, ...countriesTold(world, net, date), has ? `${busy} of ${has} servers busy${days ? `; ${days} days into an ordinary country` : ""}.` : "He has no servers yet: he builds a data centre on the Net's card.",
    `When he does it in this chat: [NET] ${PARTS}.${chased(net) ? ` ${ANSWERS}` : ""} ${COUNTED} Never for what he queues as an Action.`].join("\n");
};
// For a skip. `orders`: whether he has Actions in it. "" where he has nothing there and none.
const AHEAD = { caught: () => "catches him", held: () => "is held off by his servers", taken: (system) => `takes back its ${system}` };
export const skipNetBlock = (world, { from = "", to = "", player = "", orders = false } = {}) => {
  const net = netOn(world, from, { player }).net, told = countriesTold(world, net, from);
  if (!told.length && !orders) return "";
  const ahead = told.length ? netOn({ ...world, net }, to, { player, unseen: true }).happened.filter(({ what }) => AHEAD[what]).map(({ date, country, what, system }) => `${daySaid(date, from)}, ${country} ${AHEAD[what](system)}`) : [];
  return [HEAD, ...told, ahead.length ? `In this period: ${ahead.join("; ")}.` : "", told.length ? `Let it show in the news and in people's lives. ${COUNTED}` : "",
    orders ? `An Action of his there is a characterUpdates line: net | ${PARTS} | unseen (his Action says nobody notices) | action: <its id>.${chased(net) ? ` ${ANSWERS}` : ""} It happens as he wrote it.` : ""].filter(Boolean).join("\n");
};
