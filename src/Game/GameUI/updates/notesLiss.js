/*! Open Historia — the notices of what waits with the Liss until they are opened © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Told only in a game in which the Liss can be visited (runtime/space/madeSwitch.js). On the day they open for everybody, move these to the top of notes.js with new dates, and with new ids if other notices have gone out meanwhile: whoever has seen a newer one is shown none below it.
export const LISS_UPDATES = [
  // Game/Space/made/; Game/Space/boat/; runtime/space/age/crimes.js, prison.js, cityGoods.js, cityHomes.js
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
        "Fly to the home world of one of the nine great peoples you have met, and its sky is busy. A great freighter crosses close before you as you arrive, others overtake you, and streams of lights run both ways over the world.",
        "Freighters come in, tie up at a berth beside the station, unload and leave again. Ferries go down to the ground and come back up.",
        "Police fly their rounds. Now and then a pair turns off, comes over to look at your ship and goes on its way.",
        "Every people has ships of its own: iron keeps of the Hurn, copper market ships of the Kessari, great coiled shells of the Naiun, bells of the green Liss, winged ships of the Velune and many more.",
        "For now they are there to be seen: you cannot trade with them, and your shots go through them.",
      ],
    }],
  },
];
