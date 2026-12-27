/*! Open Historia — a country's name inside a sentence © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "the United Kingdom", "Japan". It asks for nothing else, so that any file may use it.
// i18n-ignore: a country's name in an English sentence ("of the United Kingdom", "of France").
export const withThe = (country) => (/^United |\b(?:Republic|Kingdom|Emirates|Islands|Union|States|Federation)$|^(?:Netherlands|Philippines|Bahamas|Gambia|Maldives|Comoros|Seychelles)$/.test(country) ? `the ${country}` : country);
