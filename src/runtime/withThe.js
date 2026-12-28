/*! Open Historia — a country's name in the middle of a sentence © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "the United Kingdom", "France". (In a file of its own, so that anybody can ask for it.) Pure.
// i18n-ignore: a country's name in an English sentence ("of the United Kingdom", "of France").
export const withThe = (country) => (/^United |\b(?:Republic|Kingdom|Emirates|Islands|Union|States|Federation)$|^(?:Netherlands|Philippines|Bahamas|Gambia|Maldives|Comoros|Seychelles)$/.test(country) ? `the ${country}` : country);
// A war's name as his pages say it: "The war between the United States and the United Kingdom", where it has the name the game gives one (warsTold.js). Any other
// is as it was written, and the record and the AI keep the name it was given (BUGS.md B-587).
export const warSaid = (war) => { const [by, against] = [war?.sideA?.[0], war?.sideB?.[0]]; return by && against && war.title === `The war between ${by} and ${against}` ? `The war between ${withThe(by)} and ${withThe(against)}` : war?.title; };
