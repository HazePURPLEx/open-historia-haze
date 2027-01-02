/*! Open Historia — what the AI is told of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// SWITCHED OFF (dials.js TOLD.liss) until the owner has seen the words. With it off nothing any AI gets has the Liss in it, and there is no talking to them. Two places:
//   lissCount    a line in the galaxy Advisor's count, with one order (galaxyAdvisor.js, orders.js)
//   lissPrompt   the talk with them on their own page (LissTalk.jsx): one request for one message of his, and none by itself
// Facts only, as the game keeps them. Nothing said in the talk changes a number: all that is done between them is done by its buttons. i18n-ignore: model instructions. Pure.
import { creditsWhole } from "../coins.js";
import { TOLD } from "./dials.js";
import { LISS_WISHES } from "../owners/seat.js";
import { goodsOfTrade, lissOn, lissPresent, lissRule, regionsSaid } from "./liss.js";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dayIn = (date) => { const [year, month, day] = date.split("-").map(Number); return `${day} ${MONTHS[month - 1]} ${year}`; }, signed = (worth) => (worth > 0 ? `+${worth}` : `${worth}`);
const WHY = Object.freeze({ start: "as you were when you came", wait: "your ship was left to watch in peace", guns: "guns were raised at your ship", trade: "trade", gift: "presents", treaty: "the treaty between you", ended: "a treaty with you was ended" });
const feels = (mood) => (mood >= 70 ? "warm" : mood >= 60 ? "friendly" : mood >= 40 ? "polite" : mood >= 25 ? "cool" : "cold");

export const COUNT_MOST = 220, PROMPT_MOST = 2200, SAID_MOST = 16;
export const LISS_ORDER = "[SPACE] liss | do: trade, present, sign or end | want: <goods> | give: <goods>";
export const lissCount = (world, date, { on = TOLD.liss } = {}) => {
  const now = on ? lissOn(world, date) : null; if (!now) return "";
  return `The Liss: ${feels(now.mood)}, ${now.mood} of 100; ${now.treaty ? "a treaty" : "no treaty"}; ${now.tradeFrom ? `trade again from ${dayIn(now.tradeFrom)}` : `will trade now, in ${goodsOfTrade(world, date).map(({ name }) => name.toLowerCase()).join(", ")}`}; ${now.giftFrom ? `a present again from ${dayIn(now.giftFrom)}` : `a present costs ${creditsWhole(lissPresent(world))}`}.`;
};

/** What the AI is told for one message in the talk; "" where there is nobody to talk to. */
export const lissPrompt = (world, player, date, { on = TOLD.liss } = {}) => {
  const now = on ? lissOn(world, date) : null; if (!now) return "";
  return `You are the First Light, the woman who speaks for the Liss. It is ${dayIn(date)}. You are talking with ${player}, who leads people from the Earth. Your two peoples first spoke on ${dayIn(now.met)}.
The Liss are an old, peaceful people from a shallow sea world in the Perseus Arm. They are clearly not human. They don't age. Women lead them: every ship, city and house. They speak with light in their skin as well as words, and learned this language from a century of the Earth's radio, so you speak it well and a little oddly.
What you think of ${player}: ${now.mood} of 100, ${feels(now.mood)}. Why: ${now.reasons.filter(({ kind }) => !LISS_WISHES.includes(kind)).map(({ kind, worth }) => `${WHY[kind] || kind} ${kind === "start" ? worth : signed(worth)}`).join(", ")}. Let it show in how you speak, and never say the number.
Between you: ${now.treaty ? `a treaty, signed on ${dayIn(now.treaty)}` : `no treaty. You sign one with whoever holds ${regionsSaid(lissRule(world, "treaty-regions"))} and is a friend`}. ${now.tradeFrom ? `Your ships come to trade again from ${dayIn(now.tradeFrom)}` : "Your ships are ready to trade"}.
Trade, presents and treaties are done apart from this talk: never say that one has been made, or promise one. Never make up a war, a people, a place or a danger: if you are asked about what isn't written here, say that you won't speak of it yet.
Answer what was said, in one to five sentences, and nothing but her words.`;
};
/** What was said so far, as it is sent, the last of it only: [{ role, parts }]. */
export const lissSaid = (messages, text) => { const all = (Array.isArray(messages) ? messages : []).filter((one) => ["user", "advisor"].includes(one?.role) && !one.streaming && one.text).slice(-SAID_MOST); return [...(all[0]?.role === "advisor" ? all.slice(1) : all), { role: "user", text }].map((one) => ({ role: one.role === "user" ? "user" : "model", parts: [{ text: String(one.text).slice(0, 1600) }] })); };
