/*! Open Historia — a country's name as somebody says it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "the United States", "the USA", "Britain": the name the map has for it, for whoever reads a country in a line. Pure.
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const ALSO = Object.freeze({ usa: "United States", us: "United States", "u.s.": "United States", america: "United States", "united states of america": "United States", uk: "United Kingdom", britain: "United Kingdom", "great britain": "United Kingdom", czechia: "Czech Republic", uae: "United Arab Emirates", holland: "Netherlands", "north macedonia": "Macedonia", eswatini: "Swaziland" });
// Another name for a country of the map, as the map has it; "" for any other.
export const alsoCalled = (said) => { const name = clean(said).toLowerCase().replace(/^the /, ""); return Object.hasOwn(ALSO, name) ? ALSO[name] : ""; };
// The same name plain: the map's for one also called so, else without its "the".
export const plainCountry = (said) => alsoCalled(said) || clean(said).replace(/^the /i, "");
// One of several by a name somebody says, each with the names its record has: that very name, else the only one it can be when a country's own name at the end
// ("Liberal Party" for the Liberal Party of Canada) and a last "s" ("Liberal" for the Liberals) are left out of both. None where two would fit.
const bare = (value) => clean(value).toLowerCase().replace(/^the /, "");
export const oneSaid = (rows, namesOf, said, country = "") => {
  const name = bare(said), ends = bare(country) ? [` of ${bare(country)}`, ` of the ${bare(country)}`] : [];
  const plain = (value) => { const text = bare(value), end = ends.find((each) => text.endsWith(each)); return (end ? text.slice(0, -end.length) : text).replace(/s$/, ""); };
  if (!name) return null;
  const same = rows.find((row) => namesOf(row).some((text) => bare(text) === name)), near = same || !plain(said) ? [] : rows.filter((row) => namesOf(row).some((text) => plain(text) === plain(said)));
  return same || (near.length === 1 ? near[0] : null);
};
