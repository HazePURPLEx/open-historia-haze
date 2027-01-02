/*! Open Historia — the Earth as one large page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "u click on earth and it should bring up a big panel with things in areas like people does, easy to see wht each thing is and what yorur building" (the owner, 29 December 2026; the
// drawing they said yes to: docs/integration/easier-space/earth-panel.md). The one window (GameUI/window/OneWindow.jsx) with an Overview, and a page for each part of the Earth's card
// (EarthParts.jsx, and the parts that stand on other cards too). Nothing here is a sum of its own. A country that is played, and a phone, keep the card (EarthCard.jsx).
import React, { useEffect, useState } from "react";
import { designOf } from "../../../runtime/space/age/design.js";
import { hasDock, priceOfShip, SHIPS } from "../../../runtime/space/age/fleets.js";
import { jobsAt } from "../../../runtime/space/age/jobs.js";
import { fliesRound, flownShip, OWN_DESIGN, ownShipCosts, shipNamed } from "../../../runtime/space/age/pilot.js";
import { portOf } from "../../../runtime/space/age/port.js";
import { priceOfPort, portSaid } from "../../../runtime/space/age/portBuilt.js";
import { isYou } from "../../../runtime/space/age/parties.js";
import { sizeOf, SIZES, stationPlan, stationsOn } from "../../../runtime/space/age/stations.js";
import { satellitesOn } from "../../../runtime/space/atWork.js";
import { priceOf, satellitesUp, siteOf, wayOf } from "../../../runtime/space/program.js";
import { OneWindow } from "../../GameUI/window/OneWindow.jsx";
import { placePort } from "../../Map/placingPort.js";
import { BasesHere } from "../Bases.jsx";
import { Choices } from "../Choices.jsx";
import { GoYourself } from "../Him.jsx";
import { boardsOn, JobBoard, LoadsAboard, PricesOnYou, YourJobs } from "../JobBoard.jsx";
import { NextUp } from "../NextUp.jsx";
import { GreatDay } from "../people/Legend.jsx";
import { ShipPicture } from "../ships/ShipPicture.jsx";
import { creditSaid, daySaid, moneySaid, shipSaid } from "../spaceView.js";
import { NewStation, StationsHere } from "../stations/StationsHere.jsx";
import { TakeBack } from "../TakeBack.jsx";
import { YourShip } from "../YourShip.jsx";
import { Elsewhere } from "../../GameUI/window/Elsewhere.jsx";
import { Port, PutUp, UpThere, WayUp } from "./EarthParts.jsx";
import { Own } from "../ownSaid.jsx";
import { choiceAsked } from "../openSpace.js";
import { beingBuilt, doing, earthPage, jobsFor, leftSaid } from "./earthSaid.js";
import "./earthPanel.css";

const number = new Intl.NumberFormat("en-GB"), cost = (price) => (price > 0 ? moneySaid(price) : "Free"), from = (price, more = "", say = moneySaid) => (price > 0 ? `From ${say(price)}${more}` : "Free");
const Photo = ({ of, large = false }) => <img className={large ? "oh-earth-view" : undefined} src={`${import.meta.env.BASE_URL}space-age/${of}.webp`} alt="" draggable={false} />;
const Ship = ({ world, kind }) => <span className="oh-earth-ship"><ShipPicture kind={kind} long={150} high={76} design={designOf(world)} /></span>;

// One thing in a row of them: its picture, its name, what it is, what it costs, and the one thing to press.
function Tile({ picture, name, his = false, says, price = "", none = false, act, main = false, off = false, onAct }) {
  return <article className="ohc-card oh-earth-tile" data-none={none ? "" : undefined}>{picture}<h3 data-no-translate={his ? "" : undefined}>{name}</h3><p>{says}</p>{price && <em>{price}</em>}<button type="button" data-main={main ? "" : undefined} disabled={off} onClick={onAct}>{act}</button></article>;
}

function Overview({ world, player, when, said, map, go, onPage, onTree, onFactions, onPeople, wanted }) {
  const { date } = when, building = beingBuilt(world, date), sats = satellitesOn(world, date), does = doing(world, date), jobs = jobsFor(world, player).filter(([key]) => sats[key] > 0), all = Object.values(sats).reduce((sum, many) => sum + many, 0);
  const ship = flownShip(world), here = fliesRound(world, date) === "earth", stations = stationsOn(world, date, { place: "earth" }).filter((one) => isYou(one.owner)), site = siteOf(world), rides = wayOf(world, date) === "ride", port = portOf(world), dock = hasDock(world, date);
  const plans = Object.keys(SIZES).map((size) => stationPlan(world, size, "earth", date)), open = plans.filter((one) => !one.lacks && !one.problem), one = SHIPS.freighter, freighter = priceOfShip(world, "freighter", date);
  return <>
    <Choices key={wanted} wanted={wanted} {...{ world, player, when, said, onFactions, onPeople }} onWorld={(place) => go({ place })} onColony={(colony) => go({ colony })} />
    <GreatDay {...{ world, when, said, onPeople }} wide />
    {building.length > 0 && <section><small>Being built now</small><div className="oh-earth-two">{building.map((each) => <article className="ohc-card oh-earth-build" key={each.id}>
      {each.station ? <Photo of={`stations/${each.station}`} /> : <Ship world={world} kind={each.ship} />}
      <div><h3 data-no-translate="">{each.name}</h3><p>{each.says}</p>{each.part !== null && <i role="img" aria-label={`${Math.round(each.part * 100)}% done`}><b style={{ width: `${each.part * 100}%` }} /></i>}<p className="oh-earth-when"><b>{each.station ? "Opens" : "Ready"} <span data-no-translate="">{daySaid(each.due)}</span></b><span>{leftSaid(each.left)}</span></p></div>
    </article>)}</div></section>}
    <section><small>What you have here</small><div className="oh-earth-tiles">
      {ship ? <Tile picture={ship.kind === OWN_DESIGN ? <Ship world={world} kind="cruiser" /> : <Photo of={`own-ships/${ship.kind}`} />} name={shipNamed(world, ship.kind).name} his={ship.kind !== OWN_DESIGN} says={here ? "Your own ship" : shipSaid(world, date) || "Your own ship. It isn't here now."} act={here ? (map.inShip ? "Back to your ship" : "Fly") : "Open"} main={here} off={here && said.busy} onAct={() => (here ? map.fly() : onPage("ship"))} />
        : <Tile picture={<Photo of="own-ships/orionis" />} none name="No ship of your own yet" says="Fly it yourself, round the Earth and to the planets" act={ownShipCosts(world) > 0 ? `Choose one, ${creditSaid(ownShipCosts(world))}` : "Choose one"} onAct={() => onPage("ship")} />}
      {all > 0 && <Tile picture={<Photo of="earth/satellites" />} name={all === 1 ? "1 satellite" : `${number.format(all)} satellites`} says={jobs.map(([key, { label }]) => (does[key] ? `${label}: ${does[key]}` : label)).join(". ")} act="Open" onAct={() => onPage("satellites")} />}
      {stations.map((each) => <Tile key={each.id} picture={<Photo of={`stations/${each.size}`} />} name={each.name} his says={`Space station, ${number.format(each.people || 0)} ${each.people === 1 ? "person lives" : "people live"} there`} act="Open" onAct={() => onPage("stations", each.id)} />)}
      {site && <Tile picture={<Photo of="earth/launch-site" />} name={site.name} his says={site.own ? "Your own launch site" : "You rent a place on rockets here"} act="Open" onAct={() => onPage("launch")} />}
      {port ? <Tile picture={<Photo of="earth/port" />} name="Your port" says={`${portSaid(world)}.`} act="Open" onAct={() => onPage("port")} /> : <Tile picture={<Photo of="earth/port" />} none name="No port yet" says="Goods from space land at your port" act={`Choose where, ${cost(priceOfPort())}`} onAct={placePort} />}
    </div></section>
    <section><small>Build something new</small><div className="oh-earth-tiles">
      <Tile picture={<Photo of="earth/satellites" />} name="Satellites" says="Internet, phones, weather or watching" price={from(satellitesUp(world, 1, date).price, ", up today")} act="Choose" onAct={() => onPage("satellites")} />
      <Tile picture={<Photo of="stations/wheel" />} name="Space station" says="People live there and ships dock at it" price={open.length ? from(Math.min(...open.map(({ price }) => price)), "", creditSaid) : plans[0].lacks ? `Needs ${plans[0].lacks}` : ""} act="Choose" onAct={() => onPage("stations", "", "station")} />
      {!site?.own && <Tile picture={<Photo of="earth/launch-site" />} name="Launch site" says="Your own rockets leave from it" price={rides ? "Needs Rocketry" : cost(priceOf.pad())} act="Choose" onAct={() => onPage("launch", "", "site")} />}
      <Tile picture={<Ship world={world} kind="freighter" />} name="Ships" says="Fleets for war, trade and settlers" price={dock ? (freighter > 0 ? `${one.label}: ${creditSaid(freighter)}, ${one.days} days` : "Free") : "Needs the Orbital Dock"} act="Choose" onAct={() => go({ page: "fleets", pick: "yard" })} />
    </div></section>
    <div className="oh-earth-parts"><NextUp {...{ world, player, when, go, onTree }} here="orbit" most={2} /></div>
    <Elsewhere bare world={world} part="space" date={when.date} player={player} />
  </>;
}

/** `at`: where the map is, with what he asked for (`form`) or pressed (`pick`). `onAsked`: what he goes to on it himself, which is kept there too. */
export function EarthPanel({ at, onAsked, onClose, ...shared }) {
  const { world, player, when, said, go, map } = shared, { date } = when, [page, setPage] = useState(() => earthPage(world, at)), [form, setForm] = useState(at.form), waits = jobsAt(world, "earth", date).length;
  // (The map lets go of what he asked for once it has come there; the page it opened stays.)
  useEffect(() => { if (at.form || at.pick) { setPage(earthPage(world, at)); setForm(at.form); } // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at.form, at.pick, at.asked]);
  const onPage = (to, pick = "", asks = "") => { said.clear(); setPage(to); setForm(asks); onAsked({ form: asks, pick }); }, here = { ...at, form };
  const tabs = [["overview", "Overview"], ["satellites", "Satellites"], ["stations", "Space stations"], ["launch", "Launch site"], ["port", "Your port"], ["ship", "Your ship"], ["jobs", waits ? <>Job board<i>{waits}</i></> : "Job board"]];
  return <OneWindow name="Earth" className="oh-earth-page" place="earth" tabs={tabs} tab={page} onTab={(to) => onPage(to)} page={page} beside={<><img className="oh-earth-globe" src={`${import.meta.env.BASE_URL}space-age/earth/globe.webp`} alt="" draggable={false} /><span className="oh-earth-says">Home</span></>} onClose={onClose}><div className="oh-space oh-earth-in">
    {page === "overview" ? <Overview {...shared} onPage={onPage} wanted={choiceAsked(form)} /> : <div className="oh-earth-parts" key={page}>
      {page === "satellites" && <><PutUp {...shared} /><UpThere {...shared} /></>}
      {/* (He came here to build one: that is first then.) */}
      {page === "stations" && <>{form === "station" && <Own of={NewStation} key="new" place="orbit" form={form} {...shared} />}<Own of={StationsHere} first place="orbit" {...shared} pick={at.pick} /><Own of={StationsHere} place="orbit" {...shared} pick={at.pick} /><Own of={BasesHere} place="orbit" {...shared} />{form !== "station" && <Own of={NewStation} key="new" place="orbit" {...shared} />}</>}
      {page === "launch" && <><WayUp key={form} {...shared} at={here} /><Photo of="earth/launch-site" large /></>}
      {page === "port" && <><Port {...shared} /><Photo of="earth/port" large /></>}
      {page === "ship" && <><Own of={YourShip} {...shared} onBought={() => onPage("ship", "", "fly")} /><Own of={GoYourself} place="orbit" {...{ world, when, said, go }} /></>}
      {page === "jobs" && <><PricesOnYou {...{ world, player, when, said }} /><LoadsAboard {...{ world, when, said }} /><YourJobs {...{ world, when, said, map }} />{boardsOn(world, { place: "orbit", level: 1 }, date).map((id) => <JobBoard key={id} at={id} {...{ world, player, when, said }} />)}</>}
    </div>}
    <TakeBack world={world} when={when} said={said} />
  </div></OneWindow>;
}
