/*! Open Historia — whom a card says somebody is with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A card's `partner` is a name and how it stands ("Hugo Carrington, on-off boyfriend"), and some have words there and no name ("Divorced, two kids").
// The part before the comma is a name where the game knows somebody by it, or where it is written as a whole name is. Pure.
import { findPerson } from "../circle.js";
import { foldName } from "../household.js";

export const partnerSaid = (world, card) => {
  const said = String(card?.partner ?? "").split(/[,;(]/)[0].replace(/\s+/g, " ").trim();
  if (!said) return "";
  const known = findPerson(world?.circle, said, { loose: false });
  if (known) return known.name;
  const words = said.split(" ");
  return foldName(said) !== foldName(card.name) && words.length > 1 && words.length < 5 && words.every((word) => /^\p{Lu}/u.test(word) || /^(?:de|da|di|van|von|der|den|la|le|al|bin|del|dos)$/.test(word)) ? said : "";
};

// Whether a card can be of somebody born on that day: a son may be called as his grandfather was, and the card is then the grandfather's.
const NAMESAKES = 10;
export const isTheirs = (card, born) => {
  const year = Number.parseInt(born, 10), theirs = Number.parseInt(card?.born, 10);
  return !born || !((card.died && card.died < born) || (Number.isFinite(theirs) && Number.isFinite(year) && Math.abs(theirs - year) > NAMESAKES));
};
