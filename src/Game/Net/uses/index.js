/*! Open Historia — the six systems' own parts of a country's card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each has a file of its own: `says`, what each use of it says on its button (words, or (world, country) => words), and where
// one has something to show or to choose, `Part`, which stands under the button of the use that runs: ({ row, net, country, names, seen }), `row.use` that use and
// `row.at` what it is pointed at (runtime/net/program.js withUse). `seen`: whom his cameras see (runtime/net/cameras.js).
import * as banks from "./banks.jsx";
import * as cameras from "./cameras.jsx";
import * as military from "./military.jsx";
import * as news from "./news.jsx";
import * as phones from "./phones.jsx";
import * as power from "./power.jsx";

export const PARTS = Object.freeze({ cameras, phones, banks, power, news, military });
