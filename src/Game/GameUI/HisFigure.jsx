/*! Open Historia — him, in the middle of his Things page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A plain drawn outline: what stands there until his picture is made, and where 3D doesn't run (docs/integration/inventory, jobs 4 and 5).
// `picture`: the address of a still picture of him, when there is one. It is made elsewhere, and only while the page is open.
import React from "react";

const BODY = "M100 14c-14 0-23 10-23 26 0 10 3 18 8 24l-1 13c-3 6-12 9-24 13-13 4-20 12-22 26l-9 66-7 51c-1 7 1 10 2 17l3 17c1 6 7 8 9 3l3-13 2-19 12-49 6-33 1 38c0 12-4 22-6 36-3 21-2 38 1 58l8 62c1 15-1 26 0 41l5 57c1 8-2 13-8 20-5 6-2 11 6 11h17c6 0 8-4 8-11l-1-22c0-20 4-38 5-58l4-60h2l4 60c1 20 5 38 5 58l-1 22c0 7 2 11 8 11h17c8 0 11-5 6-11-6-7-9-12-8-20l5-57c1-15-1-26 0-41l8-62c3-20 4-37 1-58-2-14-6-24-6-36l1-38 6 33 12 49 2 19 3 13c2 5 8 3 9-3l3-17c1-7 3-10 2-17l-7-51-9-66c-2-14-9-22-22-26-12-4-21-7-24-13l-1-13c5-6 8-14 8-24 0-16-9-26-23-26z";
export const HisFigure = ({ picture = "" }) => (
  <div className="oh-things-him" data-oh-figure="">
    {picture ? <img src={picture} alt="You, as you are dressed now" draggable={false} />
      : <svg viewBox="0 0 200 520" aria-hidden="true"><path d={BODY} fill="#1b222a" stroke="#4d5963" strokeWidth="1.600" strokeLinejoin="round" /></svg>}
  </div>
);
