/*! Open Historia — what the small card says of what he pressed on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A name is the card's own (SpaceMap.jsx). Here: whose it is and how many live there, what it brings him, and the few things most done there, each a part of the full card under More
// (window/rows.js, by its `data-form`). Pure; every sum is the one that part shows.
import { rivalsWaiting } from "../../../runtime/space/owners/waits.js";
import { choicesOf } from "../../../runtime/space/age/choices.js";
import { colonyOn } from "../../../runtime/space/age/colony.js";
import { fleetsOf } from "../../../runtime/space/age/fleets.js";
import { hasPost } from "../../../runtime/space/age/governors.js";
import { regionsOf } from "../../../runtime/space/age/galaxy.js";
import { isGone } from "../../../runtime/space/age/gone.js";
import { fieldNamed } from "../../../runtime/space/age/fields.js";
import { cityBy } from "../../../runtime/space/age/greatCities.js";
import { homesRound, homeWorldOf } from "../../../runtime/space/age/homes.js";
import { landAt } from "../../../runtime/space/age/lands.js";
import { freeLands, holderOf, homeAt, homesOn, othersOn } from "../../../runtime/space/age/settled.js";
import { flownShip } from "../../../runtime/space/age/pilot.js";
import { asksOf } from "../../../runtime/space/age/programmes.js";
import { coloniesOf, colonyBy } from "../../../runtime/space/age/standing.js";
import { starOf, worldsRound } from "../../../runtime/space/age/stars.js";
import { stationsOn } from "../../../runtime/space/age/stations.js";
import { isYou } from "../../../runtime/space/age/parties.js";
import { toGo } from "../../../runtime/space/age/toGo.js";
import { baseOn, normalizeSpace } from "../../../runtime/space/atWork.js";
import { placeAt, PLACES } from "../../../runtime/space/places.js";
import { monthOn, needsFor } from "../../../runtime/space/program.js";
import { leftWith } from "../../../runtime/space/age/theirs.js";
import { hasTwoPurses, spaceHolds } from "../../../runtime/space/age/credits.js";
import { peopleSaid } from "../colonySaid.js";
import { townOn } from "../made/join/cities.js";
import { stationNear } from "../stations/door.js";
import { creditSaid, moneySaid } from "../spaceView.js";

const sum = (rows, of) => rows.reduce((all, one) => all + of(one), 0);
// (Those who have left him rule themselves: theirs.js. What they bring still is what they trade with him.)
const ruleThemselves = (people) => `They rule themselves${people ? `, ${peopleSaid(people)}` : ""}`, stillHis = (world, date) => coloniesOf(world, date).filter((one) => !leftWith(world, one.id));
const inAll = (world, colonies, date) => sum(colonies, (one) => { const now = colonyOn(world, one, date); return now.made - now.costs; });
// (What is earned in space is in credits, and the rest, `home`, in the money of the Earth.)
const brings = (credits, home = 0) => {
  const all = [[credits, creditSaid], [home, moneySaid]].filter(([amount]) => Math.round(amount) !== 0), some = (sign) => all.filter(([amount]) => Math.sign(amount) === sign).map(([amount, say]) => say(Math.abs(amount))).join(" and "), more = some(1), less = some(-1);
  return all.length ? { text: [more && `Brings you ${more} a month`, less && `${more ? "costs" : "Costs"} you ${less} a month`].filter(Boolean).join(", "), good: credits + home > 0 } : null;
};
// The bases there that are no colony, by the month's rows.
const bases = (world, homes, date) => { const ids = new Set(homes.filter((one) => !one.colony).map((one) => one.id)); return sum(monthOn(world, date).filter((row) => ids.has(row.base)), (row) => row.amount); };
// Whether a row of the month is of a colony, a base or a station round another star, whose own card is the place for it. (What is of no one place, his ships, research, launches, stays with the Sun's.)
const awayAt = (world, row, date) => { const id = row.colony || row.base || row.key, one = [...coloniesOf(world, date), ...normalizeSpace(world?.hisSpace).bases, ...stationsOn(world, date)].find((each) => each.id === id); return Boolean(starOf(one?.place)); };
// How many of his live round a star outside his colonies: in the bases that are none, and on his stations (an outpost round the Earth is both).
const besides = (world, star, date) => { const his = stationsOn(world, date).filter((one) => isYou(one.owner)), seen = new Set(his.map(({ id }) => id)), bases = normalizeSpace(world?.hisSpace).bases.filter((one) => !one.colony && !seen.has(one.id)).map((one) => ({ place: one.place, people: baseOn(one, date)?.people })); return sum([...his, ...bases].filter((one) => (starOf(one.place) || "sun") === star), (one) => one.people || 0); };
const SEND = { key: "send", icon: "fight", label: "Send a fleet" }, BUILD = { key: "base", icon: "dome", label: "Build" }, CITY = (into) => ({ key: "city", icon: "walk", label: into }), GOVERNOR = { key: "governor", icon: "you", label: "Governor" }, down = (id) => ({ ...BUILD, key: `down:${id}` });
// A base where there is a free land for one. Where every land is taken, and on the Errant Moon, which has none, what he builds is in the colony he has there.
const buildOn = (world, place, his) => { const moon = placeAt(place)?.moonship; return !moon && starOf(place) ? [] : !moon && freeLands(world, place).length ? [BUILD] : his.length ? [down(his[0].id)] : []; };

// (Where he can neither go nor build yet, the card lists what going takes, and one thing to press is enough: what a base takes stays under More. Nor has he a fleet to send then.)
const tooSoon = (world, player, place, date) => needsFor(world, place, { people: true, stay: true }).length > 0 && Boolean(toGo(world, player, place, date));

// What he is asked, on the full card of the Earth and of the solar system (Choices.jsx).
const waiting = (world) => choicesOf(world).open.length + asksOf(world).length + rivalsWaiting(world).length;

/** `at`: where the map is and what is picked on it; `seat`: what he is in, with the map open over it. Gives { says, brings: { text, good } | null, acts: [{ key, icon, label }], waits?, credits? }: how many things under More want his answer, and what he has in credits, which leads to changing money (ChangeMoney.jsx). */
export function nearSaid(world, player, { level, star, place, spot, colony, region, pick }, date, { seat = "" } = {}) {
  const station = place && !spot && !colony ? stationNear(world, player, pick, date, { seat }) : null; if (station) return station;
  const fleets = fleetsOf(world).length > 0;
  if (colony) {
    const one = colonyBy(world, colony); if (!one) { const home = homesOn(world, place).find(({ id }) => id === colony); return { says: home ? peopleSaid(home.people) : "", brings: home ? brings(0, bases(world, [home], date)) : null, acts: [BUILD_THERE, ...THERE] }; }
    const now = colonyOn(world, one, date); return { says: leftWith(world, one.id) ? ruleThemselves(one.people) : `${now.stage.name}, ${peopleSaid(one.people)}`, brings: brings(now.made - now.costs), acts: [BUILD_THERE, ...THERE] };
  }
  if (place === "orbit") return { says: "Home", waits: waiting(world), brings: null, acts: [...(!flownShip(world) ? [{ key: "ship", icon: "ship", label: "Get a ship" }] : []), { key: "satellites", icon: "net", label: "Satellites" }, { ...BUILD, key: "station" }] };
  if (place && (isGone(world, place) || fieldNamed(place))) return { says: "", brings: null, acts: [] };
  if (place && spot && landAt(place, spot)) {
    const home = homeAt(world, place, spot), holder = holderOf(world, place, spot, date), his = holder.kind === "his", left = holder.kind === "left", own = home?.colony ? coloniesOf(world, date).filter((one) => one.id === home.id) : [], soon = tooSoon(world, player, place, date), lived = homeWorldOf(world, place, date);
    return { says: his ? `Yours${home?.people ? `, ${peopleSaid(home.people)}` : ""}` : left ? ruleThemselves(home?.people) : holder.kind ? "Somebody is there" : home ? "Yours soon" : lived ? `Home of the ${lived.name}` : "Nobody's yet", brings: his || left ? (own.length ? brings(inAll(world, own, date)) : brings(0, bases(world, [home].filter(Boolean), date))) : null, acts: [...(own.length && !left ? [down(home.id)] : home || starOf(place) || soon ? [] : [BUILD]), ...(fleets || (starOf(place) && !soon) ? [SEND] : [])] };
  }
  if (place) {
    const there = homesOn(world, place, date), homes = there.filter((one) => !one.left), gone = there.filter((one) => one.left), his = coloniesOf(world, date).filter((one) => one.place === place && homes.some(({ id }) => id === one.id)), people = sum(homes, (one) => one.people || 0), lived = homeWorldOf(world, place, date), others = othersOn(world, place, date).length, soon = tooSoon(world, player, place, date), city = seat === "foot" ? null : cityBy(world, place, date);
    return { says: lived && homes.length ? `Home of the ${lived.name}${people ? `, ${peopleSaid(people)} of yours` : ""}` : homes.length ? `Yours${people ? `, ${peopleSaid(people)}` : ""}` : gone.length ? ruleThemselves(sum(gone, (one) => one.people || 0)) : lived ? `Home of the ${lived.name}` : others ? (others === 1 ? "One base, not yours" : `${others} bases, none yours`) : townOn(world, place, date)?.card.near || "Nobody lives here", brings: brings(inAll(world, his.length || !gone.length ? his : coloniesOf(world, date).filter((one) => gone.some(({ id }) => id === one.id)), date), bases(world, homes, date)), acts: [...(city ? [CITY(city.into)] : []), ...(fleets || (starOf(place) && !soon) ? [SEND] : []), ...(his.length || !soon ? buildOn(world, place, his) : []), ...(hasPost(world, place, date) ? [GOVERNOR] : [])] };
  }
  if (level === 4 || (level === 3 && region)) { const rows = regionsOf(world); return { says: region ? (rows.some((one) => one.n === region) ? "One of your regions" : "") : rows.length ? (rows.length === 1 ? "1 region is yours" : `${rows.length} regions are yours`) : "", brings: null, acts: [] }; }
  if (level === 3) { const n = new Set(stillHis(world, date).map((one) => starOf(one.place) || "sun")).size; return { says: n > 1 ? `People of yours live at ${n} of them` : "", brings: null, acts: [] }; }
  const sun = star === "sun", all = coloniesOf(world, date).filter((one) => (starOf(one.place) || "sun") === star), his = all.filter((one) => !leftWith(world, one.id)), worlds = sun ? Object.keys(PLACES).length - 1 : worldsRound(star).length, people = sum(his, (one) => one.people) + besides(world, star, date), gone = all.length > his.length && !his.length;
  return { waits: sun ? waiting(world) : 0, says: [people ? `${peopleSaid(people)} of yours` : gone ? ruleThemselves(sum(all, (one) => one.people)) : "", !sun && worlds ? (worlds === 1 ? "1 world" : `${worlds} worlds`) : "", ...(sun ? [] : homesRound(world, star, date).map((one) => `among them ${one.world}, home of the ${one.name}`))].filter(Boolean).join(", "), brings: sun ? brings(...[false, true].map((home) => sum(monthOn(world, date).filter((row) => !awayAt(world, row, date)), (row) => (Boolean(row.home) === home ? row.amount : 0)))) : brings(inAll(world, all, date)), credits: sun && hasTwoPurses(world, player) ? creditSaid(spaceHolds(world, player)) : "", acts: [] };
}
// (What he does in a colony is its own card's three pages: ColonyCard.jsx.)
const BUILD_THERE = { key: "colony:build", icon: "dome", label: "Build" }, THERE = [{ key: "colony:people", icon: "people", label: "People" }, { key: "colony:green", icon: "leaf", label: "Green" }];
