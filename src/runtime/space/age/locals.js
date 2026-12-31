/*! Open Historia — those who live on the worlds of his, and could govern one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where enough people live there are always three who stand out. They are worked out from the world and the date alone, so they are the same whenever
// they are looked at and cost a save nothing: only one who is given a post is kept (governed.js). All are grown up. Pure.
import { skillsOf } from "./governed.js";
import { pickOf } from "./waits.js";

const FIRST = "Ada Amara Anders Anika Aiko Bao Bruno Carmen Chidi Clara Dara Diego Elif Emeka Esther Farid Freya Gabriel Hana Hugo Ines Isak Jamal Jun Kaia Kofi Lena Lucia Malik Marta Mei Milan Nadia Noor Olga Omar Paola Priya Rafael Rosa Sami Sofia Tariq Tomas Uma Viktor Wanja Yara Yusuf Zora".split(" ");
const LAST = "Adeyemi Almeida Andersen Banerjee Bauer Castillo Chen Costa Demir Diallo Eriksen Farah Ferrari Fischer Garcia Haddad Hansen Ibrahim Ivanova Jansen Kaur Kim Kowalski Larsen Lopez Mensah Mbeki Moreau Nakamura Nguyen Novak Okoye Olsen Park Patel Pereira Quispe Rahman Rossi Santos Sato Schmidt Silva Singh Suarez Tanaka Torres Virtanen Weber Zhang".split(" ");
const EACH = 3, YEARS = 5, two = (n) => String(n).padStart(2, "0");
// How they are drawn, as a woman or a man, goes with the first name.
const WOMEN = new Set("Ada Amara Anika Aiko Carmen Clara Dara Elif Esther Freya Hana Ines Kaia Lena Lucia Marta Mei Nadia Noor Olga Paola Priya Rosa Sofia Uma Wanja Yara Zora".split(" "));
/** "her" or "him". */
export const drawnAs = (name) => (WOMEN.has(String(name).split(" ")[0]) ? "her" : "him");
/** A name by three lots of 0 to 1, that nobody in `taken` (names folded) goes by, for somebody he meets on Earth too (lifeCards/effects.js). `drawn`: "her", "him" or "" for either. */
export const nameBy = ([first, last], drawn = "", taken = new Set()) => {
  const all = FIRST.filter((one) => !drawn || drawnAs(one) === drawn), at = Math.floor(first * all.length), from = Math.floor(last * LAST.length);
  const free = all.map((_, n) => all[(at + n) % all.length]).find((one) => ![...taken].some((name) => name.split(" ")[0] === one.toLowerCase())) || all[at];
  return `${free} ${LAST[from]}`;
};
/** Whether a name is one of theirs, so that the line above knows them. */
export const isLocalName = (name) => { const [first, last, ...more] = String(name).split(" "); return !more.length && FIRST.includes(first) && LAST.includes(last); };
/** The year the five began in which a day is. */
export const firstOf = (date) => Math.floor(Number(date.split("-")[0]) / YEARS) * YEARS;
/** [{ id, who: { name, good, keen, born } }] on a world, the same three for five years. `many`: more of them than the three, for whoever has to choose somebody new. */
export const localsAt = (place, date, many = EACH) => {
  const from = firstOf(date), skills = skillsOf();
  return Array.from({ length: many }, (_, n) => {
    const id = `local:${place}:${from}:${n + 1}`, pick = (of, all) => pickOf(`${of} ${id}`, all);
    return { id, who: { name: `${FIRST[pick("first", FIRST.length)]} ${LAST[pick("last", LAST.length)]}`, good: skills[(pick("good", skills.length) + n) % skills.length].key, ...(pick("keen", 3) === 0 ? { keen: 1 } : {}), born: `${String(from - 30 - pick("age", 26)).padStart(4, "0")}-${two(1 + pick("month", 12))}-${two(1 + pick("day", 28))}` } };
  });
};
