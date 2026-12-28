/*! Open Historia — what a country that is played has to spend on space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the Earth's card, first: what it has now, and what its Projects leave over for it each month (runtime/space/purse.js).
import React from "react";
import { fortuneOf, monthOf } from "../../runtime/space/purse.js";
import { moneySaid } from "./spaceView.js";

export function CountryPurse({ world, player }) {
  const has = fortuneOf(world, player), month = monthOf(world, player);
  return <article>
    <small>Money for space</small>
    {has === null ? <p>Space is free for your country for now, as its Projects are: nobody has worked out its economy yet.</p> : <>
      <div className="oh-space-line"><span>To spend now</span><b data-no-translate="">{moneySaid(has)}</b></div>
      {month !== null && <div className="oh-space-line"><span>Added each month</span><b data-no-translate="">{moneySaid(month)}</b></div>}
      <p>It is what your Projects leave over. What you don&apos;t spend is kept, and what space earns is added.</p>
    </>}
  </article>;
}
