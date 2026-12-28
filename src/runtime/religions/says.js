/*! Open Historia — what religions come to, for the sums that can't ask them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who follows what (religions.js) is worked out from the regions, the votes and the wars, which themselves read his money, a country's numbers and
// his say. So those sums ask here, and religions.js gives the answers as it loads (countryDays.js loads it, with every day that is counted), as
// doorsSay.js does for the web. Imports nothing. Without a religion of his and without a ban: nothing.
const NOTHING = Object.freeze([]), says = {};
export const religionsSay = (answers) => { Object.assign(says, answers); };
export const bansIn = (world) => says.bansIn?.(world) ?? NOTHING;
export const banParts = (world, country, date) => says.banParts?.(world, country, date) ?? {};
export const followersPay = (world, from, to) => says.followersPay?.(world, from, to) ?? NOTHING;
export const followersYear = (world, date) => says.followersYear?.(world, date) ?? 0;
export const hisCountries = (world) => says.hisCountries?.(world) ?? NOTHING;
export const sayFrom = (world, country, date) => says.sayFrom?.(world, country, date) ?? 0;
export const sayMost = (world) => says.sayMost?.(world) ?? 0;
