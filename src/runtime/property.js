/*! Open Historia — his property: homes, house prices, letting and mortgages © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How can we improve buildings and ownership of homes?" (HazePURPLEx, 2026-12-15): a property on his sheet
// (character.js normalizePossession, its Properties category) can be the home he lives in, grow in value by the
// scenario's yearly rate, be let for a rent paid in at every time skip, and carry a mortgage whose monthly payment the
// game charges until it is paid off. The money itself moves in character.js settleCharacterPeriod.
//
// Pure, and runs in bare node. Imports nothing.

// A Properties item, by its category however the sheet names it ("Properties", "Property").
export const isProperty = (item) => /^propert/i.test(String(item?.category ?? "").trim());

// The monthly payment that pays off `owed` over `years` at `rate` percent a year (a repayment mortgage). 0 for none.
export const monthlyPayment = (owed, rate, years) => {
  const months = Math.round(Number(years) * 12);
  const sum = Number(owed);
  if (!(sum > 0) || !(months > 0)) return 0;
  const r = Number(rate) / 100 / 12;
  return r > 0 ? (sum * r) / (1 - (1 + r) ** -months) : sum / months;
};

// A value grown by `growth` percent a year over `days`, to the pound.
export const grownValue = (value, growth, days) => {
  const v = Number(value);
  if (!(v > 0) || !Number(growth) || !(days > 0)) return v;
  return Math.max(0, Math.round(v * (1 + Number(growth) / 100) ** (days / 365)));
};

// What a mortgage owes after `days` of interest and `paid` paid off, never below nothing.
export const owedAfter = (owed, rate, days, paid) => Math.max(0, Math.round((Number(owed) * (1 + (Number(rate) / 100) * (days / 365)) - Number(paid)) * 100) / 100);

// The people living at a property, by name, as its `residents` lists them.
export const residentsOf = (item) => [...new Set(String(item?.residents ?? "").split(/[,;]|\s+and\s+/i).map((name) => name.trim()).filter(Boolean))];
