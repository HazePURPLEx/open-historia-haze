// How a country's religions move by themselves. A group that shrank there from 2010 to 2020 (Pew, 2025) goes on shrinking by the same part of itself,
// ever slower: half as fast after 20 years. The groups that grew there take what it loses, in the parts they really grew by.
import { table } from "./table.mjs";
const SLOWS = 20, REAL = { "United Kingdom": [62.4, 49.4], "United States": [78.3, 64.0], Australia: [67.1, 46.8], Brazil: [89.2, 80.7], Poland: [97.3, 91.2] };
const t = table(), left = (years) => (SLOWS / Math.LN2) * (1 - 0.5 ** (years / SLOWS)) / 10; // in decades at the real pace
for (const [c, [was, now]] of Object.entries(REAL)) console.log(c, [0, 10, 30, 50].map((y) => `${2016 + y}: ${(t[c].shares.C * (now / was) ** left(y)).toFixed(0)}%`).join("  "));
