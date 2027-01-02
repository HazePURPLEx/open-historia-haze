/*! Open Historia — where the records ask what somebody's traits do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The companies, the colonies and his own bars stand under the family's records, which what somebody is like is read from: so they can't import atWork.js, and
// ask here. atWork.js puts its own in as it loads, which gameState.js sees to. Until then, and in a game without traits, all of it does nothing.
const ANSWERS = { runsCompany: () => ({ growth: 1, sells: 1 }), governs: () => 1, losesLoyalty: () => 1, wantsToRise: (world, who, was) => Boolean(was), growsFaster: () => 1, quickerAt: () => 1 };
export const answerWith = (those) => { Object.assign(ANSWERS, those); };
export const runsCompany = (...asked) => ANSWERS.runsCompany(...asked);
export const governs = (...asked) => ANSWERS.governs(...asked);
export const losesLoyalty = (...asked) => ANSWERS.losesLoyalty(...asked);
export const wantsToRise = (...asked) => ANSWERS.wantsToRise(...asked);
export const quickerAt = (...asked) => ANSWERS.quickerAt(...asked);
export const growsFaster = (...asked) => ANSWERS.growsFaster(...asked);
