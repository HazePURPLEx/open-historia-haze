/*! Open Historia — the great peoples who come to him after the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each comes when he has made himself seen: so many years after his first region of the galaxy a ship of theirs comes to him. Or a ship of his comes to their star first, and they
// speak to it there. From that day he has met them (others.js), and what is theirs begins (throneHurn.js, races.js). Whoever has no world (`there` "") can only come to him. How many years and days is his to change (rules/numbers.js
// SPACE_OTHERS). It costs him nothing and asks nothing of him. Nothing is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { homeOf } from "./homes.js";
import { hasMet, monthsOn, withKnown } from "./others.js";
import { withRace } from "./races.js";
import { ageOf, told, withAge } from "./record.js";
import { beenOn } from "./starMap.js";
import { starOf } from "./stars.js";

// years, there: the numbers that say when.      comes, met: what he reads where they come to him, and where he comes to them.
const COMERS = Object.freeze([
  { id: "hurn", years: "o-hurn-comes", there: "o-hurn-home",
    comes: "A black warship came in with fire in the seams of its plates, and somebody spoke: they are the Hurn, five houses under one throne, and they wanted to see who has taken so many stars",
    met: "Their warships were round you before you had seen them, black, with fire in the seams of their plates, and somebody spoke: they are the Hurn, five houses under one throne. Nobody comes here unasked, they said, and they liked it" },
  { id: "kessari", years: "o-kessari-comes", there: "o-kessari-home",
    comes: "A ship of bronze and blue enamel came in with every lamp lit, like a piece of a city, and somebody in gold spoke: they are the Kessari, they lend and they sell, and they had heard that you are good for it",
    met: "Before your ship had stopped, somebody had already offered to buy it. They are the Kessari, and in their round city everything has a price, also the answer to who told them you were coming" },
  { id: "velune", years: "o-velune-comes", there: "o-velune-home",
    comes: "Somebody with wings came to the brightest light you have, and four hands were folded at once: they are the Velune, and Seraphel speaks for them. They carry news, she said, and they had come for yours",
    met: "They saw the light of your ship from the other side of their world, and came flying to it. They are the Velune, Seraphel speaks for them, and the first thing she asked was what is new" },
  { id: "green", years: "o-green-comes", there: "o-green-home",
    comes: "A long green ship came in without a sound, and Thaleira spoke: they are the green Liss, who left the warm seas for the woods long ago, and she wanted to know what you do with yours",
    met: "A long green ship was beside you before you came to their wood, and Thaleira spoke: they are the green Liss, who left the warm seas for the woods long ago. Walk softly here, she said" },
  { id: "ennu", years: "o-ennu-comes", there: "",
    comes: "A black drop in a thin ring stood off your ships, and nobody saw it come. The Ennu have watched the Earth for longer than anybody has written there. They have no world, they said, and they need none" },
  { id: "violet", years: "o-violet-comes", there: "",
    comes: "A dark ship with wings like a dragon's came in, and its captain spoke: they are the violet Liss, who walked out on their own people and never had a home since. Nyvaren leads them, for as long as the ships follow" },
  { id: "naiun", years: "o-naiun-comes", there: "o-naiun-home",
    comes: "A ship full of water came in, and two people looked out of it: Oressa and Othraun, who rule the Naiun at the bottom of a sea. They are married, their envoy said, and both of them would like to know who you are",
    met: "Lights came up from the deep before your ship had touched the water. They are the Naiun, and their envoy asked politely that you leave the sea as you found it. Oressa and Othraun, who rule it together, had come up to see you" },
  { id: "orrukai", years: "o-orrukai-comes", there: "",
    comes: "A worn green ship asked for leave to land, and somebody with five golden eyes put a book on the table: they are the Orrukai, soldiers for hire. Their world is gone, their captain said, and their word is whatever is signed in here" },
  { id: "ordin", years: "o-ordin-comes", there: "o-ordin-home",
    comes: "A grey ship came in, on the second, and a machine spoke: they are the Ordin. Their builders are gone, their work is not. They have counted you, they said, and will count you again",
    met: "They had a place ready for your ship before it was sent. They are the Ordin, machines whose builders are gone, and they have kept every street swept for somebody who isn't coming back" },
  { id: "thrum", years: "o-thrum-comes", there: "o-thrum-home",
    comes: "Something flew in that had grown and wasn't built, and all of it looked at you at once. The Thrum have one mind and one hunger. It said nothing. It went round you once, and left",
    met: "The world was hollow, and it glowed, and all that lived in it turned to your ship at once. The Thrum have one mind and one hunger" },
  // (They never come. Whoever wants to meet them has to go that far.)
  { id: "ouranth", years: "", there: "o-ouranth-home",
    met: "Somebody was waiting, twice as tall as you and as bright as a window. They are the Ouranth, and all but one of them sleep. You are the first in a very long time, she said, and went back to watching" },
]);
const firstRegion = (world) => Object.values(ageOf(world).regions).map(({ begun }) => begun).filter(Boolean).sort()[0] || "";
const daysThere = (world, { there }) => (there && ruleHolds(world, there) ? Math.max(1, Math.round(ruleNumber(world, there))) : 0);
/** The day they come to him, or "" while nothing brings them. */
const comesOn = (world, one) => { const first = one.years && ruleHolds(world, one.years) ? firstRegion(world) : ""; return first ? monthsOn(first, Math.max(1, Math.round(ruleNumber(world, one.years) * 12))) : ""; };
const thereOn = (world, one, day) => { const days = daysThere(world, one), on = days ? beenOn(world, starOf(homeOf(one.id)), day) : ""; return on ? addGameDays(on, days) : ""; };
const met = (world, one, day, says) => { const row = { on: day, what: "visit", id: one.id, says }; return { world: withRace(withKnown(withAge(world, (age) => told(age, row)), one.id, "met", day), one.id, day), row }; };

/** He himself comes to a star (him.js): whoever of them lives there speaks to him on that day. { world, happened }. */
export const comersGreet = (world, star, day) => {
  const one = COMERS.find((who) => starOf(homeOf(who.id)) === star && !hasMet(world, who.id) && daysThere(world, who)); if (!one) return { world, happened: [] };
  const { world: next, row } = met(world, one, day, one.met); return { world: next, happened: [row] };
};

export const comersPart = Object.freeze({
  key: "comers",
  // (What says when is asked of the whole world as the skip began; a region begun in the skip is seen on the day it begins, as every part is asked on each day something happens.)
  begin: (world) => ({ rules: world.builtInRules }),
  nextDay: (age, from, { rules }) => { const world = { hisSpace: { on: from, age }, builtInRules: rules }; return COMERS.filter(({ id }) => !hasMet(world, id)).flatMap((one) => [comesOn(world, one), thereOn(world, one, from)]).filter(Boolean).map((on) => (on > from ? on : addGameDays(from, 1))).sort()[0] || ""; },
  onDay: (world, day) => {
    const happened = []; let after = world;
    // (One people a day, also where several are due at once.)
    for (const one of COMERS) { if (hasMet(after, one.id)) continue; const there = thereOn(after, one, day), on = comesOn(after, one), way = there && there <= day ? one.met : on && on <= day ? one.comes : ""; if (way) { const now = met(after, one, day, way); after = now.world; happened.push(now.row); break; } }
    return { world: after, happened };
  },
});
