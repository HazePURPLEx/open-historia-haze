/*! Open Historia — texts on his phone, answered © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The phone's two ways to the AI (phone.jsx): a person answering his text when he presses Send, and someone in his life
// texting him first now and then while he plays (AI/gameplay.js answerPhoneText, sendPhoneTextFirst).
import { answerPhoneGift as askAboutGift, answerPhoneGroup as askGroup, answerPhoneText as ask } from "../AI/gameplayLazy.js";
import { whileAnswering } from "./phoneAnswering.js";

export { findDates, sendPhoneTextFirst, speakOnPhone } from "../AI/gameplayLazy.js";
// (Known to whoever draws their conversation for as long as it takes, so that nothing offers to ask them twice.)
export const answerPhoneText = (what) => whileAnswering(what?.person?.author, () => ask(what));
export const answerPhoneGift = (what) => whileAnswering(what?.person?.author, () => askAboutGift(what));
export const answerPhoneGroup = (what) => whileAnswering(`group:${what?.id}`, () => askGroup(what));
