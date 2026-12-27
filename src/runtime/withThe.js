/*! Open Historia — a country's name in the middle of a sentence © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "the United Kingdom", "France". (In a file of its own, so that anybody can ask for it.) Pure.
export const withThe = (country) => (/^United |\b(?:Republic|Kingdom|Emirates|Islands|Union|States|Federation)$|^(?:Netherlands|Philippines|Bahamas|Gambia|Maldives|Comoros|Seychelles)$/.test(country) ? `the ${country}` : country);
