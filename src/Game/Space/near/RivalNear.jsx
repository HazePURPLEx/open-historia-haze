/*! Open Historia — the small card of somebody else's fleet on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whose it is, what is in it, and where it goes and when. One that comes for something of the player's (`comes`) has his answers to it as well. `one`: a row of runtime/space/map/others.js. There is nothing to order here: it isn't his.
import React from "react";
import { shipsSaid } from "../../../runtime/space/age/fleets.js";
import { whereSaid } from "../../../runtime/space/age/roads.js";
import { RivalCard } from "../rivals/RivalCard.jsx";
import { Country } from "../LandCard.jsx";
import { daySaid } from "../spaceView.js";

export const RivalNear = ({ one, world, date, tools }) => <>
  {tools}
  <h2><Country code={one.owner} /></h2>
  <p className="oh-near-says"><span data-no-translate="">{one.name}</span>, {shipsSaid(one.ships)}</p>
  <p className="oh-near-says">{one.flying ? <><span>{`On its way to ${whereSaid(world, one.to)}`}</span>, <span>there on</span> <span data-no-translate="">{daySaid(one.due)}</span></> : one.comes ? <><span>{`Sets out for ${whereSaid(world, one.to)}`}</span> <span data-no-translate="">{daySaid(one.left)}</span>, <span>there on</span> <span data-no-translate="">{daySaid(one.due)}</span></> : `At ${whereSaid(world, one.from)}`}</p>
  {one.comes && <RivalCard world={world} date={date} />}
</>;
