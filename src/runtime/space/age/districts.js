/*! Open Historia — the twelve districts of a colony © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he can put on a plot, in the order he is offered them. `better`: the districts it does a quarter more beside. Nothing is ever worse for where it
// stands. What each does to money, people and research is colony.js's; how each looks is src/Game/Space/ground/.
const district = (key, name, does, better = []) => Object.freeze({ key, name, does, better: Object.freeze(better) });
export const DISTRICTS = Object.freeze([
  district("homes", "Homes", "Room for people to live.", ["park"]),
  district("farm", "Farm", "Feeds everybody, so the colony costs less to keep and more children are born.", ["water"]),
  district("water", "Water", "Costs less to keep, and fuel: ships leave from here for less."),
  district("power", "Power", "Every district beside it does a quarter more."),
  district("mine", "Mine", "Metal: building here is cheaper, and it earns."),
  district("works", "Works", "Makes things and earns money.", ["mine"]),
  district("lab", "Laboratory", "Your space research goes faster."),
  district("shipyard", "Shipyard", "Builds ships here.", ["works"]),
  district("port", "Port", "Ships turn round quicker, so they make more trips."),
  district("garrison", "Garrison", "Soldiers who will fight for you in any war on Earth."),
  district("park", "Park", "More people want to come and live here."),
  district("air", "Air works", "Thickens the air, and makes this world green.", ["water"]),
]);
export const DISTRICT_KEYS = Object.freeze(DISTRICTS.map(({ key }) => key));
const BY_KEY = new Map(DISTRICTS.map((one) => [one.key, one]));
export const districtOf = (key) => BY_KEY.get(key) || null;
