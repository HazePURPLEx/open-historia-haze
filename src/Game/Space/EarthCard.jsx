/*! Open Historia — round the Earth: his satellites, his stations, and the way up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The card of the Earth in a game played as a country, and on a phone. A person's game on a computer has a page of its own for it (earth/EarthPanel.jsx), of the same parts (earth/EarthParts.jsx).
import React from "react";
import { flownShip, ownShipNeeds } from "../../runtime/space/age/pilot.js";
import { siteOf, wayOf } from "../../runtime/space/program.js";
import { GreatDay } from "./people/Legend.jsx";
import { BasesHere } from "./Bases.jsx";
import { NewStation, StationsHere } from "./stations/StationsHere.jsx";
import { GoYourself } from "./Him.jsx";
import { OnePerson } from "./OnePerson.jsx";
import { YourShip } from "./YourShip.jsx";
import { Own } from "./ownSaid.jsx";
import { Choices } from "./Choices.jsx";
import { NextUp } from "./NextUp.jsx";
import { Port, PutUp, UpThere, WayUp } from "./earth/EarthParts.jsx";

export function EarthCard({ world, player, when, said, at, go, map, onTree, onFactions, onPeople }) {
  const { date } = when, shared = { world, player, when, said };
  // Rockets of his own with nowhere to leave from: that is what he came here to mend, so it stands first.
  const first = !siteOf(world) && wayOf(world, date) !== "ride", wayUp = <WayUp {...shared} at={at} onTree={onTree} />;
  // (Once he has one, it stands at the top of the card of wherever he is: SpaceMap.jsx.)
  const early = !ownShipNeeds(world, date), yours = !flownShip(world) && <OnePerson {...{ world, player }}><Own of={YourShip} {...{ ...shared, go, map, onTree }} onBought={() => go({ place: "orbit", form: "fly" })} /></OnePerson>;
  return <>
    <Own of={StationsHere} first place="orbit" {...{ ...shared, go, map, onTree }} pick={at.pick} />
    <Choices {...{ ...shared, onFactions, onPeople }} onWorld={(place) => go({ place })} onColony={(colony) => go({ colony })} />
    <GreatDay {...{ world, when, said, onPeople }} />
    <NextUp {...{ world, player, when, go, onTree }} here="orbit" most={2} />
    {first && wayUp}
    {early && yours}
    <PutUp {...shared} />
    <UpThere {...shared} />
    <Own of={StationsHere} place="orbit" {...{ ...shared, go, map, onTree }} pick={at.pick} />
    <Own of={BasesHere} place="orbit" {...{ ...shared, go }} />
    {!early && yours}
    <OnePerson {...{ world, player }}><Own of={GoYourself} place="orbit" {...{ world, when, said, go }} /></OnePerson>
    <Own of={NewStation} key={at.form} place="orbit" form={at.form} {...{ ...shared, go, map, onTree }} />
    {!first && wayUp}
    <Port {...shared} />
  </>;
}
