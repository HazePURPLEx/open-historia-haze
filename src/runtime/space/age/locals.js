/*! Open Historia — those who grew up on the worlds of his, and could govern one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where enough people live there are always three who stand out. They are worked out from the world and the date alone, so they are the same whenever
// they are looked at and cost a save nothing: only one who is given a post is kept (governed.js). All are grown up. Pure.
import { skillsOf } from "./governed.js";
import { pickOf } from "./waits.js";

const FIRST = "Ada Amara Anders Anika Aiko Bao Bruno Carmen Chidi Clara Dara Diego Elif Emeka Esther Farid Freya Gabriel Hana Hugo Ines Isak Jamal Jun Kaia Kofi Lena Lucia Malik Marta Mei Milan Nadia Noor Olga Omar Paola Priya Rafael Rosa Sami Sofia Tariq Tomas Uma Viktor Wanja Yara Yusuf Zora".split(" ");
const LAST = "Adeyemi Almeida Andersen Banerjee Bauer Castillo Chen Costa Demir Diallo Eriksen Farah Ferrari Fischer Garcia Haddad Hansen Ibrahim Ivanova Jansen Kaur Kim Kowalski Larsen Lopez Mensah Mbeki Moreau Nakamura Nguyen Novak Okoye Olsen Park Patel Pereira Quispe Rahman Rossi Santos Sato Schmidt Silva Singh Suarez Tanaka Torres Virtanen Weber Zhang".split(" ");
const EACH = 3, YEARS = 5, two = (n) => String(n).padStart(2, "0");
/** [{ id, who: { name, good, keen, born } }] on a world, the same three for five years. */
export const localsAt = (place, date) => {
  const from = Math.floor(Number(date.split("-")[0]) / YEARS) * YEARS, skills = skillsOf();
  return Array.from({ length: EACH }, (_, n) => {
    const id = `local:${place}:${from}:${n + 1}`, pick = (of, many) => pickOf(`${of} ${id}`, many);
    return { id, who: { name: `${FIRST[pick("first", FIRST.length)]} ${LAST[pick("last", LAST.length)]}`, good: skills[(pick("good", skills.length) + n) % skills.length].key, ...(pick("keen", 3) === 0 ? { keen: 1 } : {}), born: `${String(from - 30 - pick("age", 26)).padStart(4, "0")}-${two(1 + pick("month", 12))}-${two(1 + pick("day", 28))}` } };
  });
};
