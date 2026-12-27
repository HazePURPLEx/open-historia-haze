/*! Open Historia — the posts he holds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// An office, a seat he has won, and a company that pays him as its director, for "Education & Work" on his page: it said "Not studying or working" of an
// MP (BUGS.md B-419). His jobs are his own list's (character.js), and one that is there already isn't said twice. Pure.
import { withThe } from "./hisOffice.js";
import { hisOffices } from "./leadersChanged.js";
import { hisSeats } from "./races.js";
import { payingSeats } from "./seatPay.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
// [{ key, title, at, pay }], `pay` a year or 0 where none is known: his offices first, his seats, then the companies.
export const postsOf = (world, player, { date = "" } = {}) => {
  const paying = payingSeats(world, date), jobs = list(world?.character?.jobs).filter((job) => job?.status === "working");
  const shown = (title) => jobs.some((job) => [job.name, job.role].some((said) => fold(said) === fold(title)));
  return [
    ...hisOffices(world, player).filter((one) => !shown(one.title)).map((one) => ({ key: `office:${one.country}`, title: one.title, at: withThe(one.country), pay: 0 })),
    ...hisSeats(world).filter((seat) => !shown(seat.title)).map((seat) => ({ key: `seat:${seat.id}`, title: seat.title, at: "", pay: paying.find((one) => one.id === seat.id)?.pay || 0 })),
    ...list(world?.character?.businesses).filter((firm) => firm?.account && !["closed", "sold"].includes(firm.status) && !firm.heldBy)
      .flatMap((firm) => list(firm.directors).filter((one) => (one?.name === "him" || (player && fold(one?.name) === fold(player))) && Number(one.salary) > 0).map((one, at) => ({ key: `firm:${firm.id || firm.name}:${at}`, title: one.role || "Director", at: firm.name, pay: Number(one.salary) }))),
  ];
};
