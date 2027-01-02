/*! Open Historia — the notices of what waits with the Liss until they are opened © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Told only in a game in which the Liss can be visited (runtime/space/madeSwitch.js). On the day they open for everybody, move these to the top of notes.js with new dates, and with new ids if other notices have gone out meanwhile: whoever has seen a newer one is shown none below it.
import { madeOpen } from "../../../runtime/space/madeSwitch.js";

export const LISS_UPDATES = [
  // Game/Space/made/; Game/Space/boat/; runtime/space/age/crimes.js, prison.js, cityGoods.js, cityHomes.js; runtime/space/owners/wants.js, seat.js; Game/Space/rivals/LissWant.jsx
  {
    id: "2027-01-the-liss",
    kind: "major",
    date: "2027-01-02",
    banners: [
      {
        theme: "theLiss",
        scene: "descent",
        title: "Down to the Liss",
        lead: "Fly round the home of the Liss, choose their city, and your ship takes you down through fire and cloud to a landing pad on the water. No loading screen stands in the way.",
        sections: [
          { heading: "The way down", icon: "plane", items: [
            "Your ship dives at the city you saw from space, glows as the air takes hold of it, and breaks through the clouds.",
            "The city lies before you. You glide in over the sea and get out beside your ship.",
          ] },
          { heading: "Across their world", icon: "ship", items: [
            "Eleven islands lie around the city: towns, reefs, a singing hollow, a crown under the sea. Boats you steer yourself take you there.",
            "Point at any place on the map and a light takes you to it at once.",
          ] },
          { heading: "Round their star", icon: "star", items: [
            "Their great ring, a portal, mirrors and a shipyard hang between their worlds, all solid: you fly round them and through what is open.",
            "Fleets cruise round the ring, freighters come out of the portal and dock, and patrols circle.",
            "Land in Ismere, a town of theirs under glass on the ice of Calal IV.",
            "Fly your ship into the portal and come out at another of their worlds at once, for a small toll. It stays shut while you are at war with them or have a price on your head.",
            "The ground of a moon or a planet is ready sooner as you fly there, and a look at the map no longer begins it anew.",
          ] },
        ],
      },
      // Game/Space/made/join/kindsIn.js
      ...(madeOpen() ? [{
        theme: "planets",
        scene: "journeys",
        title: "Ground worth landing on",
        lead: "Mars, Mercury, Venus, Ceres, Pluto, the moons of the giants and the empty planets of other stars have new land. Each kind has a look of its own, and it looks the same from space as it does under your feet.",
        sections: [
          { heading: "Round our Sun", icon: "sun", items: [
            "Banded canyons on Mars, white peaks on Venus under an orange sky, bright craters on the moons of Jupiter and Saturn.",
            "Your colonies stand where they stood, on level ground.",
          ] },
          { heading: "At other stars", icon: "star", items: [
            "Rivers of fire, salt flats, copper hills, sulphur, blue glaciers, warm seas with islands and many more: 27 kinds of planets.",
            "Moons come in amber, scorched, struck, furrowed and dyed stone, with their giant over the horizon.",
          ] },
          // Game/Space/made/finds/; runtime/space/age/outings.js
          { heading: "Something to find on TRAPPIST-1 b", icon: "eye", items: [
            "Dust storms rise, move and die out over the red desert by themselves. You see them from orbit, and on the ground as a wall coming towards you. Drive round it, outrun a slow one, or find shelter.",
            "Follow the unknown signal from orbit. It lies somewhere else in every new game. Three old pillars there only wake while a storm blows over them: touch all three in one storm and see what comes up.",
            "Keep behind something big while it blows: your suit doesn't last in the open. Nothing you have found is ever lost.",
            "What lies in the hall is yours to sell or to put on show. How often storms come and how long your suit lasts is on the Rules & AI page.",
          ] },
          { heading: "Eighteen worlds of their own", icon: "map", items: [
            "Each is found in one place only. Five stand alone: a warm eye of sea in a world of ice, an aurora over fjords, fields of diamond, a world broken in pieces and a red twin with a giant in its sky.",
            "Thirteen more have one theme each: towers of blue glass, rose lakes, hot springs in steps, a coral land, forests of giant mushrooms, a sea of lilies and a yard of cranes that somebody left.",
          ] },
          // Game/Space/made/beasts/
          { heading: "Life in the great swamp", icon: "leaf", items: [
            "Herds of tall reedwalkers graze in the shallows of Delta Pavonis III. Walk slowly and you get close. Run or shoot, and they are gone.",
            "Mirelurks hunt. By day they keep to the water, by night they come on land in pairs. Jaws open means a bite is coming, so step back.",
            "Little lampkins follow you about. When one puts out its light, a hunter is near.",
            "A bite wears out your suit, and it mends by itself when nothing bites you. If it gives out, you wake where you landed and lose nothing.",
          ] },
          { heading: "Good to know", icon: "eye", items: [
            "Lava, acid and brine are ground you can walk on. They don't hurt you.",
          ] },
        ],
      }] : []),
      {
        theme: "theLiss",
        scene: "city",
        title: "A city of shell and light",
        lead: "Hundreds of people walk its quays and bridges. The light goes with the clock, from morning over a golden evening into the night.",
        sections: [
          { heading: "Live there", icon: "people", items: [
            "Look at a weapon, a dress or a dish on display and buy it with one key.",
            "Ride their trains, eat over the canal, dance in the club, or buy a furnished home.",
          ] },
          { heading: "Their law", icon: "swords", items: [
            "Guards answer a crime in the city. Pay, give yourself up, fight or get away.",
            "Whoever has killed goes to a prison under the sea. Wait there, or find the way out.",
          ] },
          { heading: "What they want of you", icon: "people", items: [
            "In a new game with rivals the Liss ask things of you: leave a young people alone, or pay whoever comes for your land and keep the peace.",
            "Do it, and their seven Tidemothers may vote you a seat at their Long Table. Then warships of theirs stand beside yours.",
            "Say no too often, and they shut their door for a few years.",
          ] },
        ],
        button: "To the Liss",
      },
    ],
  },
  // Game/Space/fly/traffic/
  {
    id: "2027-01-ships-at-their-homes",
    kind: "minor",
    date: "2026-12-31",
    banners: [{
      title: "Ships travel about the aliens' home worlds",
      items: [
        "Fly to the home world of one of the nine great peoples you have met, and its sky is busy: freighters, liners, small private craft and guards, already moving as you arrive.",
        "Freighters come in, tie up at a berth beside the station, unload and leave again. Ferries go down to the ground and come back up.",
        "Police fly their rounds. Now and then a pair turns off, comes over to look at your ship and goes on its way.",
        "Every people has ships of its own: ore trains of the Hurn, floating markets of the Kessari, great whale-shaped ships of the Naiun, winged ships of the Velune and many more.",
        "For now they are there to be seen: you cannot trade with them, and your shots go through them.",
      ],
    }],
  },
];
