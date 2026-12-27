/*! Open Historia — which great works the galaxy's card names © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All that stand, are being built or can be begun; and of those that can't be yet only the next step: so there is always one thing ahead that he knows the way to,
// and never the whole list. From his first region on. Pure.
export const knownHere = (all) => {
  const next = Math.min(...all.filter(({ status }) => status === "shut").map(({ step }) => step)), order = { open: 0, building: 1, done: 2, shut: 3 };
  return all.filter((one) => one.status !== "shut" || one.step === next).sort((a, b) => order[a.status] - order[b.status]);
};
