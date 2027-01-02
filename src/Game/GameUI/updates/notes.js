/*! Open Historia — what each update brings, as the notice behind the vault door tells it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "because the vault door only appears after updates by default now, behind it
// there should be a notice pupup thing announcing the new update and what it
// adds (for minor updates it can be very bland, for major updates it must be
// beautiful, complex and decorated)"; "it should also be custom themed for
// each major update. make it easy to add a custom detailed update thing (and
// animated at times) so its not a hassel to add in the future"; "not every
// update will be in the war theme, there will be a very complex variety. make
// it so it also supports multiple update banners that you can click next
// arrows to see the others if multiple major things are done at once" (the
// owner, 2026-10-15).
//
// EVERY CHANGE PLAYERS WILL NOTICE SHIPS WITH ITS NOTICE HERE, written by
// whoever makes it, unprompted (AGENTS.md; the full guide, with examples:
// docs/update-notices.md).
//
// HOW TO ADD AN UPDATE'S NOTICE
//
//   1. Put an update at the TOP of NEW_UPDATES below (newest first), with an `id`
//      that is new and never reused. A device is shown each update once
//      (updateNotices.js); one that missed several is shown all it missed.
//   2. Give it one BANNER or several: several are paged with arrows (one for
//      each big thing the update does). A banner is the words of one page.
//   3. A MINOR update's banner: a title and a few `items`. It is shown as a
//      plain card (UpdateNotice.jsx MinorBanner); nothing else is needed.
//   4. A MAJOR update's banner: a title, a `lead`, `sections` of items. With no
//      `theme` it is shown in the decorated default (DefaultBanner), coloured
//      by its `palette`. With a `theme`, by that theme's own component: copy
//      themes/ThemeTemplate.jsx to themes/<Name>.jsx, name it in
//      themes/index.js with its chrome (how the arrows, markers, Skip and the
//      button between its pages look), and build it from the kit
//      (updateKit.jsx). A theme may
//      draw several kinds of page, told apart by the banner's `scene`. A theme
//      is loaded only when one of its banners is shown.
//   5. To look at it while making it, open the game with
//      ?updateNotice=<the update's id> (or ?updateNotice=latest): it is shown
//      at once, door or no door, and not remembered as seen.
//
// The words are the player's: plain, and what the update does for them. They
// go into the interface catalog with every other string (public/lang).
//
//   update   { id, kind: "major" | "minor", date: "YYYY-MM-DD", channel?: "alpha" | "beta", banners: [banner] }
//   banner   { title, subtitle?, lead?, theme?, scene?,
//              palette?: { accent, ink, soft, ground, card, buttonInk },
//              items?: [text],                          (a minor update's lines)
//              sections?: [{ heading, icon, items: [text] }],
//              button? }                                (on the last banner: closes)
// `icon` is one of updateKit.jsx ICONS.

import { PAST_UPDATES } from "./notesPast.js";
import { lissOpen } from "../../../runtime/space/madeSwitch.js";
import { LISS_UPDATES } from "./notesLiss.js";
import { RELEASES } from "./notesReleases.js";

// The updates since the notice existed, newest first (new ones at the top); with the past (notesPast.js) they
// make UPDATES, newest first by date.
const NEW_UPDATES = [
  ...(lissOpen() ? LISS_UPDATES : []),
  // Game/Space/made/strikes/
  {
    id: "2027-01-superweapon-fire",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Your superweapons strike with real fire",
      items: [
        "The Long Stone ends in a ball of fire, and leaves a crater with thrown rock and dust round it.",
        "Ships hit by the Flare Hook, the Mirror Shore or the Rookery burst into flames.",
        "Fire comes up where the Core Thief opens the ground, and where the pieces of a moon come down.",
      ],
    }],
  },
  // PoliticalMap/places/SpotCard.jsx, OwnPlace.jsx, runtime/placeForSale.js
  {
    id: "2027-01-london-worth-visiting",
    kind: "major",
    date: "2027-01-02",
    banners: [{
      theme: "highStreet",
      title: "Shop, train and go out in London",
      lead: "The places in London now open the pages you already have. Buy your food, train, meet your friends, and buy the place itself if you like it.",
      sections: [
        { icon: "map", heading: "Shops and food", items: [
          "Press a shop to see what that shop sells. The Shop on your phone has food and everyday things as well.",
          "Food goes with your things. Eat it from Equipment, on the You page.",
        ] },
        { icon: "dumbbell", heading: "Gyms", items: [
          "Train now raises your Fitness at once, once a day.",
          "Train here every week puts it in your schedule.",
        ] },
        { icon: "people", heading: "Pubs and clubs", items: [
          "Somebody you know who lives in London may be there that night. Press them to spend the evening together.",
          "You can also go dancing with someone, or meet somebody new.",
        ] },
        { icon: "coins", heading: "Buy the place", items: [
          "Buy a pub, café, shop, gym, club or hotel, all of it or a part. A busy street brings more customers.",
          "It joins your companies on the Business page, and that page takes you back to it on the map.",
        ] },
      ],
      button: "Close",
    }],
  },
  // (What waits with the Liss: notesLiss.js.)
  // Superweapons steered by hand (Game/Space/fly/weaponCraft.js, deed.js, weapons/bridgeSaid.js).
  {
    id: "2027-01-steer-superweapons",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "On the bridge of your superweapons",
      items: [
        "Press a superweapon in space, then Take control. You sit on its bridge and fly it yourself, to any world and with the hyperdrive. Press V to see it from behind.",
        "Point its bow at a world, a region or a star and hold the left button until it is full of power. The Sunderer burns a world apart, the Core Thief tears its heart out, and the Comet Rain floods it.",
        "Ride the Long Stone down to the ground, drop the Falling Legion on a country at war, open the Long Winter before a world, or pull a flare out of a star with the Flare Hook.",
        "It costs what it costs on the map, takes as long and has the same limits, and you can take it back.",
        "The Rookery and the Listening Dark can be flown too. The Errant Moon and the Mirror Shore stay as they are.",
        "Take control works on a fleet that rests at a planet too: sit down in one of its ships and fly it off wherever you point.",
        "After a planet bursts you stay where you are, and the view waits until the fire is out.",
      ],
      button: "To the bridge",
    }],
  },
  // GameUI/evening/WithThem.jsx, runtime/talk/
  {
    id: "2027-01-be-with-them",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Be with somebody",
      items: [
        "You see whoever you are with through your own eyes, and say or do anything you can think of. They answer with words, with what they do and with their face.",
        "Press Be with them on somebody's page, or Be here with someone on the map: in a pub, a restaurant, a gym or a shop, at home or at work.",
        "Do here has things that fit the place: buy a round, make them a tea, shake their hand.",
        "You can talk at once, and they appear in 3D as soon as the picture is ready. Turn 3D off on the screen or in Settings, and you see only their photo or initials, and the words.",
        "Rivals and people at work can be met too, not only friends.",
        "They remember it later, also when you text them.",
        "It takes the place of Spend the evening. Everything you say or do is one AI request, as a text is.",
      ],
    }],
  },
  // (What waits with the Liss: notesLiss.js.)
  // GameUI/people/UpThere.jsx, GameUI/power/UpThereTab.jsx, GameUI/business/MoneyUpThere.jsx, Space/ChangeMoney.jsx
  {
    id: "2027-01-people-power-and-money",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "People, power and money in one place",
      items: [
        "People has a page In space: who leads your fleets, who governs your worlds and who works aboard your ships. Press one for their card there, and come back from it to their page.",
        "Power has a page In space: what waits for your answer, how far each country has come, those of yours who want something of their own and the peoples you have met. A country's own page says how it does in space as well.",
        "Business, Money now shows your credits beside your money at home, and what everything of yours in space earns and costs in a month. Press a line for its card, or change money right there.",
        "Under the price of a launch, a base, a station, a ship, a fleet or a district you now see what you have to pay it with.",
        "A card under Today about space now opens that very question, wherever you are.",
        "The page of each people you meet says what they want.",
      ],
    }],
  },
  // PoliticalMap/alive/calendar.js, server/scriptedPlaces.js
  {
    id: "2027-01-real-events-on-the-map",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Real events on the map",
      items: [
        "The big events of the real world now pop up on the map in the town they happen in, on the day.",
        "Press one to get involved, read about it or go there.",
        "They show wherever in the world they happen. Anything else still shows only near you, your people or what you own.",
      ],
    }],
  },
  // port/people.js, land/scene.js
  {
    id: "2027-01-ports-without-stops",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Space ports without the stops",
      items: [
        "At the Earth's space ports the game no longer stops for a moment when you come near the people there, or when the port comes into sight.",
      ],
    }],
  },
  // runtime/schemes/, GameUI/people/PlansPage.jsx
  {
    id: "2027-01-people-with-plans",
    kind: "major",
    date: "2027-01-02",
    banners: [{
      theme: "redString",
      title: "People with plans of their own",
      lead: "Your friends want things. So do the people who can’t stand you, and so do two families who are about to move in round the corner.",
      sections: [
        { icon: "people", heading: "What people want", items: [
          "A friend may open a café, go after a better job, or ask to come along on your ship. Help them, or don’t: they remember either.",
          "Somebody who can’t stand you may be after your name, your money, a friend or your crew. You often hear of it first, and can do something about it.",
        ] },
        { icon: "flag", heading: "Two families", items: [
          "Each has a head, grown-up children, a trade and something it wants. Be their friend, their rival, or play one against the other.",
        ] },
        { icon: "chess", heading: "Plans of your own", items: [
          "Win somebody over, dig up what they hide, turn one of a family to your side, or break a family’s hold. Take a friend along for better odds.",
          "Everything is under People, in “Plans”.",
        ] },
        { icon: "ship", heading: "Friends aboard", items: [
          "Ask a friend to work on your ship. They come for half the pay, and bring their quarrels with them.",
        ] },
      ],
    }],
  },
  // GameUI/science/WorkingOn.jsx, Space/ResearchPage.jsx, runtime/space/owners/demandAhead.js
  {
    id: "2027-01-research-in-one-place",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Research in one place, and no demand missed",
      items: [
        "Research now shows what is under way in space and on Earth together, with how long each takes.",
        "Press In space there for the whole space tree, and On Earth on the tree to come back.",
        "A long skip now also ends on the day somebody in space makes a demand on you, so you have the full time to pay, bluff or get ready.",
        "On the map of space no name is hidden under a button or sticks out from behind a page.",
      ],
    }],
  },
  // runtime/space/owners/quarrels.js, runtime/powerSpace.js
  {
    id: "2027-01-powers-against-rivals",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Your powers against rivals",
      items: [
        "When a rival sends ships for your land, a power that makes peoples like you can win them over. In Rise to Power that is Magnetism.",
        "They turn round, and offer to buy the land instead. You can still say no.",
        "A house of the Hurn that names a price leaves you alone.",
        "With a power that brings luck, such as Fortune Thread, a bluff is always believed.",
      ],
    }],
  },
  // PoliticalMap/alive/
  {
    id: "2027-01-living-map",
    kind: "major",
    date: "2027-01-02",
    banners: [{
      theme: "livingMap",
      title: "The map is alive",
      lead: "Everybody in your life and everything you own now stands on the flat map of the Earth, and the map moves while time runs.",
      sections: [
        { icon: "people", heading: "Your people", items: [
          "You, your family, your friends, the people who work for you and your enemies stand in their cities as small faces.",
          "Press a face to ring them, text them, go there or open their page. Press an enemy and you can cause trouble.",
          "Anybody who has no town yet is listed under On the map, at Not on the map.",
        ] },
        { icon: "star", heading: "What is yours", items: [
          "Your businesses, homes, plots, buildings, launch sites and vehicles show from the whole world down. Press one to open it.",
          "On the map lists them all. Press a name to fly there, or take the tick off a kind to hide it.",
        ] },
        { icon: "plane", heading: "It moves", items: [
          "While time runs, planes and ships are on their way, fronts move and night goes over the Earth.",
          "When something happens near you, your people or what you own, it pops up in that place. Press it to get involved, or leave it.",
        ] },
      ],
    }],
  },
  // runtime/powerSpace.js, Game/Space/fly/battle/powers.js, Game/Space/made/powers
  {
    id: "2027-01-powers-in-battle",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Your powers in space battles",
      items: [
        "Three kinds of power now work in a battle you fly yourself. In Rise to Power they are Shield, Lightning and Slow Time.",
        "Press Z and nothing can hurt your ship for 10 seconds.",
        "Press G and lightning leaps through up to 5 enemy ships in front of you.",
        "Press B and everything but you goes 5 times slower for 10 seconds.",
        "Any power can do one of these: pick it on the power's own page, under what it does in space.",
        "Every number of them is on the Rules & AI page, where you can change or delete it.",
      ],
    }],
  },
  // runtime/links/firmsBuild.js, runtime/links/land.js
  {
    id: "2027-01-built-by-yours",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Your companies build it, your land counts",
      items: [
        "Your construction, software, aerospace, robotics, energy and semiconductor companies make everything you build and send up in space 10% cheaper each, 25% at most.",
        "They are paid for that work: 10% of what you pay goes to each of them.",
        "Finished offices of yours hold the staff of your companies that work for clients. No rent is paid for them, and the offices still bring theirs.",
        "People who live in your homes make life in that country better, and your grip on it grows with them.",
        "Your companies, the Earth in space and the card of your plot each show what they do elsewhere. Every number is on the Rules & AI page.",
      ],
    }],
  },
  // runtime/heirs/, GameUI/people/Heirs.jsx
  {
    id: "2027-01-old-age-and-will",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Old age, and your will",
      items: [
        "Some day between 80 and 100 you die of old age. The game stops and asks who carries on. Somebody who has stopped ageing doesn't die of it, and with no family left you live on.",
        "On the family tree you can name somebody in your will. If you named nobody, you pick when it happens.",
        "If nobody of your family is 18 yet, time runs on to the day your oldest child turns 18, and they carry on from there.",
        "One heir gets everything, and there is no tax on what you leave.",
        "Old age has a switch of its own on the Rules & AI page.",
      ],
    }],
  },
  // GameUI/advisorPlace.js, GameUI/AdvisorWindow.jsx
  {
    id: "2027-01-advisor-window",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "A panel you can move, and long messages you can read",
      items: [
        "Drag the Advisor by its heading and it comes off the side: put it anywhere on the screen, and pull its edges and corners to make it larger or smaller.",
        "As a window it takes no room from the map. The game remembers where you left it and how large it was.",
        "Drag it to the right edge, or press the button beside Close, and it stands at the side again.",
        "Your own long messages are folded after a few lines. Press Show all of it to read the rest.",
        "The chat keeps up with a long answer while it is being written, and stays where you are once you scroll up. Newest takes you back down.",
      ],
    }],
  },
  // runtime/workAndStudy.js, runtime/lifeCards/firstDay.js, runtime/freight.js, GameUI/you/WorkAndStudy.jsx
  {
    id: "2027-01-from-nothing",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Starting from nothing",
      items: [
        "A job now has a first day. You choose how it goes, and you can meet somebody there who becomes one of your people.",
        "In the second week work asks something of you: money tonight, or something that lasts longer.",
        "Jobs lead on to better ones. Months in one job open the next, without the points it asks of others, and a better job may be offered to you.",
        "New under You, Work and study: work where rockets and satellites are made, from packing parts to directing launches.",
        "There you may have to get a part to a launch in time. If it's late, the rocket flies without your satellite.",
        "Without work, look out for the card in the newsagent's window.",
      ],
    }],
  },
  // runtime/heirs/, GameUI/people/Heirs.jsx
  {
    id: "2027-01-family-carries-on",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Your family can carry on for you",
      items: [
        "Open Love life, press Family tree, and press Carry on as them beside a grown child of yours, or somebody else of your blood. From then on you play them.",
        "You choose whether you hand over and live on, or die that day. Either way you stay on the family tree.",
        "Your money, what you owe, homes, companies, everything in space, your projects, your enemies and the people who work for you go on with them.",
        "Your body, powers, secret names, job, offices, love life, chats and plans stay yours alone.",
        "Nobody under 18 can carry on. The list says from which day a child can. Undo takes all of it back.",
      ],
    }],
  },
  {
    id: "2027-01-eighteen-more-faces",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Eighteen more faces, and coats without holes",
      items: [
        "Seven more women are in the Editor, from 29 to 60: Cleo, Gulnara, Ingeborg, Ivalu, Mahin, Marli and Soledad.",
        "Eleven more men, from 30 to 66: Amaru, Dariush, Deng, Eirik, Guoliang, Julian, Kathir, Kwabena, Moussa, Rustam and Takeshi.",
        "They talk, smile, wear every hairstyle, hat and pair of glasses, and can be mixed with all the others.",
        "A long coat or a dressing gown no longer has a hole in the back when somebody lies on their side, and a blazer's hem is clean over a dress.",
        "People who sit near you in a crowd blink each in their own time, not together.",
      ],
    }],
  },
  // Game/Space/fly/battle (line.js, parts.js, shields.js, will.js), runtime/space/battleKinds.js, weapons.js
  {
    id: "2027-01-fleets-in-lines",
    kind: "major",
    date: "2027-01-02",
    banners: [{
      theme: "battleLines",
      title: "Fleets that fight like fleets",
      lead: "Battles in space are larger, longer and easier to follow. The great ships hold their lines kilometres apart, and the small ones fight it out between them.",
      sections: [
        { icon: "ship", heading: "Ships of a real size", items: [
          "Large ships are hundreds of metres long now, and the largest over a kilometre. None of them stands still.",
          "Moons and planets are far larger beside them.",
        ] },
        { icon: "swords", heading: "Shields, then parts", items: [
          "A large ship's shield has four sides. Break one, and hit the hull behind it.",
          "Then you can shoot out its engines, its heavy guns or what makes its shield. Your own ship can lose parts too, and your crew mends them.",
        ] },
        { icon: "chess", heading: "Large fleets have a plan", items: [
          "They hold their line, go round the other side, or shoot at one ship after another. You are told which.",
          "A side runs once it has lost too much, not because one ship fell.",
        ] },
        { icon: "flag", heading: "Leave it to the fleet", items: [
          "Press Escape in a battle to go while your ships fight on to the end.",
          "If your own ship goes down, they fight on too. The rules of a battle are on the Rules & AI page, where you can change them.",
        ] },
      ],
      button: "To the front",
    }],
  },
  // runtime/space/map/lanes.js routeOf, runtime/space/age/roads.js, Space/zoom/alongLanes.js
  {
    id: "2027-01-fleets-along-the-lanes",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Fleets follow the lanes",
      items: [
        "Everybody's fleets now fly from star to star along the lanes, and their line on the map shows the way.",
        "Most trips between stars take longer than before. You see the day they arrive before you send them.",
        "Your own ship still flies straight.",
        "You can turn this off on the Rules & AI page.",
      ],
    }],
  },
  // runtime/space/owners, Space/rivals
  {
    id: "2027-01-rivals-in-space",
    kind: "major",
    date: "2027-01-02",
    banners: [{
      theme: "rivalFlags",
      title: "You aren't alone up there",
      lead: "In a new game, other countries and companies go to space as well. They save up, build, settle and choose for themselves. The Moon fills up, and some of them will want what is yours.",
      sections: [
        { heading: "They want your land", icon: "flag", items: [
          "A friendly rival asks to buy your land, and takes no for an answer.",
          "After a skip, What changed begins with what rivals did: land or ships you lost, or the battle you won.",
          "An unfriendly one sends warships. Pay them, bluff, or fight.",
          "Their ships are on the map, with the day they arrive. Press them to answer. Time stops the day before they are there.",
          "The Hurn may come for tribute once you have met them.",
        ] },
        { heading: "The Kessari lend", icon: "coins", items: [
          "Borrow from them on their own page in space, once you have met them.",
          "Pay back late, and Ruzhan comes to collect. Pay him, ask for more time, or fight him.",
        ] },
        { heading: "You set the numbers", icon: "gear", items: [
          "All nineteen rules are on the Rules & AI page, under Rivals in space.",
          "Change any number there, or take a rule out.",
        ] },
      ],
      button: "To the Moon",
    }],
  },
  // Space/zoom/ (lanesOn.js, othersOn.js, lean.js, goodsShown.js), Space/send/, Space/galaxy/Dark.jsx, runtime/space/map/, runtime/dueStops.js
  {
    id: "2027-01-lanes-between-the-stars",
    kind: "major",
    date: "2027-01-02",
    banners: [{
      theme: "starLanes",
      title: "Lanes between the stars",
      lead: "The map of space now reads like a chart: seen from straight above, with lanes from star to star, and dark wherever nobody of yours has been.",
      sections: [
        { icon: "map", heading: "A galaxy to find", items: [
          "Only the nearest stars are known at first. Each place you reach brings its neighbours to light, and a people you meet shows you where it lives.",
          "Lanes join the stars. Far out lie older roads, and nobody knows who built them.",
          "Point at a star to see its lanes. Its card lists where they lead.",
        ] },
        { icon: "ship", heading: "Left picks, right sends", items: [
          "Press a ship or a fleet with the left button to pick it, then a world with the right button to send it there.",
          "Looking at a planet no longer sends anything to it.",
          "The line of the way stays until the ship arrives, and Stop ends the trip at the nearest world.",
        ] },
        { icon: "eye", heading: "Yours is gold, and only yours", items: [
          "Gold on the map is what is yours and nothing else. Other countries' bases and flags keep their own colours.",
          "\"You are here\" and \"Find me\" follow you wherever you are.",
          "Tilt leans the map, Flat lays it down again, and Goods shows or hides who has plenty and who lacks.",
        ] },
        { icon: "calendar", heading: "Time waits for you", items: [
          "Time stops by itself on the last day of a job you took, when a deal asks something of you, on the day you meet somebody and when you arrive.",
          "It works while time runs, and a long skip stops for it too, except for a meeting, which it asks you about first.",
          "You can turn it off in the Timeline.",
        ] },
      ],
    }],
  },
  // runtime/payday.js, GameUI/payday.jsx, runtime/lifeCards/
  {
    id: "2027-01-payday",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "A payday once a month",
      items: [
        "Your wages, rent and bills are now paid once a month, on the 1st. Until then the days are counted up, so a job you leave on the 17th still pays you for its 16 days.",
        "What you can't pay stays owed and is paid first out of the next money you have on a payday. Counting starts now: nothing from before is added.",
        "While you owe money, a payday leaves you £300 to live on.",
        "The Bank on your phone and the Money page show your next payday beforehand: what comes in, what is due and what is left.",
        "The AI knows when your payday is and what you still owe.",
        "Payday, what stays owed and the £300 are on the Rules & AI page under Payday and what you owe, where you can change them or take them out.",
        "Small event cards about daily life now come with the AI on too, at most one a week and only while time runs by itself. Event cards in the game setup turns them off.",
      ],
    }],
  },
  // runtime/links/, runtime/takeover.js, runtime/stepIn.js
  {
    id: "2027-01-works-together",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "What you build works together",
      items: [
        "The people of your colonies and your finished superweapons count when you demand a country.",
        "When life is bad in the country your rockets fly from, more people want to move to your colonies, and it costs you less to take them.",
        "Your YouTube channels, live streams, social media accounts and podcasts can speak for your movements and religions. Some of those who follow them join.",
        "They can also speak up in a vote once a month, and not only once.",
        "Rostra has posts about what really happened in your game, on Earth and in space, also when you play without the AI.",
        "You can change every number of this on the Rules & AI page.",
      ],
    }],
  },
  // runtime/links/, GameUI/window/Elsewhere.jsx, Space/FromHere.jsx
  {
    id: "2027-01-there-and-back",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Earth and space lead to each other",
      items: [
        "What you send home from space shows on the next vote of that country, with how many points it gives the government.",
        "Your bank says which ship brought which money, and a press shows you the ship.",
        "The find that people need for another world leads you back to that world, and says what is still in the way.",
        "Your days in space stand in your plans, and the journey and the plans lead to each other.",
        "Before you send a ship or go yourself, the card says which of the two takes you away from home.",
        "Earth in space, People and Money now say what they do in the rest of your game.",
      ],
    }],
  },
  // Game/AI/lifeWords.js
  {
    id: "2027-01-one-life",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "The game knows you're one person",
      items: [
        "When you play a person, the AI now plans your projects for you, with your own money and your own people. Before, it planned them as if you were a government.",
        "What a project costs is worked out in the money you really use, not in dollars.",
        "Suggestions for what to do next are about your life: your people, your companies, your plans.",
        "What you type as an Action keeps every name, sum and condition you wrote. The AI mends the spelling and adds nothing of its own.",
        "Scenes, posts, talks and texts know that you live one person's life. If you play a country, nothing changes.",
      ],
    }],
  },
  // runtime/madeThen.js, runtime/space/age/stationFolk.js
  {
    id: "2027-01-mends-after-london",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Things that are mended",
      items: [
        "A new game under a name you have played before no longer changes your face in the older game.",
        "Nothing lies over the research and countries pages in space any more: every part of them can be read and pressed.",
        "People you ask in the peoples' cities don't give you the same answer twice while they have something new to say.",
      ],
    }],
  },
  // PoliticalMap/city/, PoliticalMap/places/HisCard.jsx
  {
    id: "2027-01-london-from-above",
    kind: "major",
    date: "2027-01-02",
    banners: [{
      theme: "cityFromAbove",
      title: "London, seen from above",
      lead: "Zoom in on London on the map of the Earth and it becomes the city itself, with its streets, parks and buildings. Zoom out and you have the map back.",
      sections: [
        { icon: "map", heading: "Press a place and go", items: [
          "Cafés, pubs, shops, banks, gyms and hotels stand on their own streets. Press one to see what you can do there.",
          "Press Go there and you are there the same day. Have a drink, take out cash, shop, train or plan something for later.",
        ] },
        { icon: "star", heading: "Your home and your work", items: [
          "Your home and your job are in the city as well. Press one to go there, go home or plan something.",
          "If one has no place yet, press Not on the map yet and click the building it is in.",
        ] },
        { icon: "eye", heading: "Good to know", items: [
          "London is the first city. Every other town looks as it did.",
          "The streets come over the internet. Without it you keep the plain map.",
        ] },
      ],
      button: "Close",
    }],
  },
  // server/fateStart.js, runtime/space/age/him.js, Space/aboard/Crew.jsx
  {
    id: "2027-01-new-worlds-begin-as-fate",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "New worlds begin as Fate",
      items: [
        "\"Create Scenario\" now begins on Fate's own map, and you play as one person. A country or a group is a switch on the scenario's Simulation page.",
        "\"Your last order\" in space says where you are going, not just that you are on your way.",
        "The crew page says \"an engineer\".",
        "You can open the map while walking in a people's city and go to another planet; the game no longer stops.",
      ],
    }],
  },
  // GameUI/main/, runtime/PageGuard.jsx, Space/seat/kept.js, Map/worldMapNeeded.js
  {
    id: "2027-01-one-screen",
    kind: "major",
    date: "2027-01-02",
    banners: [{
      theme: "oneScreen",
      title: "One screen, from your home to the stars",
      lead: "Earth and space were two games with two sets of buttons. Now there is one screen, and it stays the same wherever you are.",
      sections: [
        { icon: "map", heading: "One way up and down", items: [
          "Home, World, Solar System and Stars stand at the bottom right, on Earth and in space.",
          "What is yours is listed at the left. Press a home, a person, a world or a fleet to go to it.",
          "A new game opens at your home, not on the whole world.",
        ] },
        { icon: "calendar", heading: "One clock, one money line", items: [
          "Pause, play, faster and skip ahead are in one place at the top, and run Earth and space together.",
          "Your money stands beside the date: pounds and credits, and what a full month brings or costs.",
          "Settings and Exit game are at the top left.",
        ] },
        { icon: "eye", heading: "Type it, or pick it", items: [
          "The box at the bottom is always there. Type what you want to do, or the name of a place, a person or a page to go there.",
          "Above it stands what waits for your decision today.",
          "Ships and fleets share one page.",
        ] },
        { icon: "star", heading: "You stay where you are", items: [
          "Loading a game brings you back to the very place you left, in space too.",
          "Launching something, skipping time and reading the news no longer throw you back to the map of the Earth. News has a button that takes you there.",
          "If one page breaks, only that page closes, and the game goes on.",
        ] },
      ],
    }],
  },
  // GameUI/people/, runtime/people.js, phoneCalendar.jsx, AdvisorRecipients.jsx, Space/near/nearSaid.js, AI/gameplay.js
  {
    id: "2027-01-mends-2-january",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "Things that are mended",
      items: [
        "Somebody who invites you can be answered: the yes and no stand open on their page when you press \"Has asked you something\".",
        "When you rename somebody who is married, their partner's page has the new name too.",
        "On your phone's calendar you can open, change or cancel a plan that is still to come, and a plan can't be put on a day gone by.",
        "A group of advisors can still be changed after one of them has retired.",
        "The Sun's card counts your people at bases and on stations, and the money on it is only what the solar system brings.",
        "A war that the story settles no longer leaves an event behind asking how it goes.",
      ],
    }],
  },
  // scripts/scenarios/rise-to-power/ratings.mjs
  {
    id: "2027-01-people-fit-their-story",
    kind: "minor",
    date: "2027-01-02",
    banners: [{
      title: "People are what their story says",
      items: [
        "In a new game of Fate: Rise to Power 1.2, the numbers and traits of the people you meet now fit who they are. Before, dice gave them, and nearly everybody came out average.",
        "Sir Julian Marchbank is ruthless and greedy, Seraphina is as fit as anybody alive, and Harriet rows like it.",
        "The same goes for their families, for the people in power and for the leaders of other countries.",
        "Strangers still get theirs by chance, and you can still change anybody's by hand.",
      ],
    }],
  },
  // runtime/nature/, GameUI/people/Nature.jsx
  {
    id: "2027-01-what-people-are-like",
    kind: "major",
    date: "2027-01-01",
    banners: [{
      theme: "bornWith",
      title: "Everybody has traits",
      lead: "In a new game everybody has five numbers they were born with and a trait that life gave them: you, your family, whoever you know, leaders and governors.",
      sections: [
        { heading: "Born with", icon: "people", items: ["Mind, Looks, Body, Health and Reflexes, each from 1 to 10. From 7 up it has a name, such as Genius or Ironblood, and it helps. Nothing under 7 costs anything.", "A child gets half of each number from each parent. Press a number to see which half came from whom."] },
        { heading: "Made by life", icon: "flame", items: ["Ambitious, Loyal, Brave, Ruthless, Greedy, Kind, Suspicious or Hot-headed.", "Press a trait to see what it does.", "Not doing anything yet: Brave, Kind, Suspicious, Hot-headed and the number for Reflexes. Body only helps your own Fitness so far."] },
        { heading: "Who you give a job", icon: "coins", items: ["A company grows faster under a clever boss, and a colony's research goes quicker under a clever governor.", "Somebody Greedy makes you more money, and keeps a little of it."] },
        { heading: "Change what you like", icon: "gear", items: ["Every number and trait can be changed by hand, on anybody's page and under Body and looks on your own. Undo takes it back.", "How good-looking you are is now your Looks: one number in one place.", "How much each one does is on the Rules & AI page, under What people are like."] },
        { heading: "A calmer page", icon: "eye", items: ["Somebody's page shows less at once: who they are, what they are like, what they want and how you two get on. Press a line to open the rest."] },
      ],
    }],
  },
  // runtime/family/bornLook.js, SceneMaker/js/people/takesAfter.js.
  {
    id: "2027-01-children-take-after",
    kind: "minor",
    date: "2027-01-01",
    banners: [{
      title: "Children take after their parents",
      items: [
        "A child's face, skin, hair, eyes and height now come from both parents. Two white parents have a white child, and the child of a white and a black parent is in between. Brothers and sisters look related, but not the same.",
        "It is the same with any other race: horns, ears, tails and wings are passed on whole, smaller or not at all, and so is the colour of the skin.",
        "Hair and eyes can skip a generation, where the game knows the grandparents. A secret child takes after the real father.",
        "The family tree says how somebody looks and what they are, such as half Liss, and so does the tag after their name.",
        "Whoever you made a look for, and whoever you are or were with, keeps the face they have.",
      ],
    }],
  },
  // SceneMaker/js/page/carry.js, parts/on-part.js
  {
    id: "2027-01-parts-go-anywhere",
    kind: "minor",
    date: "2027-01-01",
    banners: [{
      title: "Parts go anywhere in the Editor",
      items: [
        "Drag any part onto the body, or press it in the list and drag it afterwards. It goes wherever you let it go: there is no list of places it has to keep to.",
        "Parts stand on other parts too, such as horns on a wing, a gem on a horn or a hand on something you drew.",
        "Any part can be one or one on each side, anywhere, also on the chin, down the back and on an arm you added.",
        "Take off a head, an arm or a leg, and what stood there moves to what is left of it instead of hanging in the air.",
        "Parts can be far smaller and far bigger than before, and somebody can wear up to 200 of each sort.",
      ],
    }],
  },
  // Space/fly/wonder/afar.js
  {
    id: "2027-01-creatures-from-afar",
    kind: "minor",
    date: "2027-01-01",
    banners: [
      {
        title: "Great creatures come from afar",
        items: [
          "The Maw no longer turns up wherever you fly. It lives in one place in the whole galaxy, far from home, at a star wrapped in dust.",
          "There it hangs in its own cloud and can be seen from afar. It is slow and heavy, it turns to whoever comes close, and nobody flies through it.",
          "Swarms of jellyfish drift in from far away instead of appearing before you, once on a visit, and leave the same way.",
          "The storm on Jupiter comes up from behind the horizon.",
        ],
      },
    ],
  },
  // Space/seat/SeatPause.jsx, SeatBack.jsx, kept.js
  {
    id: "2027-01-escape-in-space",
    kind: "minor",
    date: "2027-01-01",
    banners: [{
      title: "Escape and your place in space",
      items: [
        "In your ship, on foot, at a station and in a city, Escape now opens a small menu: Go on, Settings, Save, Leave to the map. It never throws you out, however often you press it.",
        "On the map of space Escape closes what is open there and brings you back to what you were playing. The maps of the Earth come only by their own buttons.",
        'Look at the maps of the Earth whenever you like: "Back to your ship" or "Back to your walk" brings you to the very spot you left.',
        "A game you left in space opens in space again, with the same button to go on where you were.",
      ],
    }],
  },
  // Space/fly/Flight.jsx intoCity, runtime/space/age/greatCities.js cityWord
  {
    id: "2027-01-way-into-their-cities",
    kind: "minor",
    date: "2027-01-01",
    banners: [{
      title: "The way into their cities",
      items: [
        "When you land on the home world of one of the older peoples, you are told that their city is there and how to walk in. If you haven't met them yet, you are told that too.",
        "The button into their city is there on foot as well, beside your ship. When you leave the city, you stand where you stood before.",
        "The card of a star says which of its worlds is somebody's home.",
      ],
    }],
  },
  // Space/land/call.js
  {
    id: "2027-01-call-your-ship",
    kind: "minor",
    date: "2027-01-01",
    banners: [{
      title: "Your ship comes when you call it",
      items: [
        "Walked too far on a moon, an empty planet or at a colony of yours? Press C, or the button at the top, and your ship flies over to you by itself.",
        "It comes down on level, free ground 20 to 40 metres from you, or as near as it can, and tells you how far. It never comes down on you, on people or on buildings.",
        "On the Earth it stays at its space port.",
      ],
    }],
  },
  // Space/fly/twins.js, Space/land/skies.js, Space/walk/heavensOn.js place, Space/zoom/zoomView.js
  {
    id: "2027-01-the-other-world-stays",
    kind: "minor",
    date: "2027-01-01",
    banners: [{
      title: "The other world stays in the sky",
      items: [
        "Where two worlds circle each other, the other one no longer disappears when you land. The whole of it hangs over the horizon just as you saw it from your ship, and the same when you walk into your city there.",
        "By day you see it pale through the air, and by night with the light of its sun on it.",
        "Where a star has a second one beside it, that one now sets with the first. It used to shine all night, with dark scraps of cloud in front of it.",
        "On the map of space, the names of two such worlds no longer lie across each other.",
      ],
    }],
  },
  // public/space-age/vehicles, suits (scripts/space-age/suits/far.py), Space/directions.js
  {
    id: "2027-01-cars-from-afar",
    kind: "minor",
    date: "2027-01-01",
    banners: [{
      title: "The same from afar",
      items: [
        "Rovers, loaders, barriers and masts in your colonies no longer look black from far off and change as you come closer.",
        "The black dots with a pale glow round them are gone from them.",
        "People in space suits look as sharp from across the street as from beside them.",
      ],
    }],
  },
  // Space/zoom/zoomView.js lived, Space/zoom/levels.js nearHome
  {
    id: "2027-01-homes-from-above",
    kind: "minor",
    date: "2026-12-31",
    banners: [{
      title: "Their worlds from above",
      items: [
        "On the map of space you come as near to a people's home world as its globe looks good, and no nearer. The bare ground that showed no city is gone from there.",
        "To see their cities, press Go there and land, as before.",
      ],
    }],
  },
  // Live/LiveTime.jsx useBoxes, Live/liveClock.js seeBoxes
  {
    id: "2027-01-news-boxes-go",
    kind: "minor",
    date: "2026-12-31",
    banners: [{
      title: "The news makes room",
      items: [
        "The boxes of news under the date go away by themselves, one after the other, once you have had about ten seconds to read them. Why time stopped stays for twenty.",
        "Each has a ✕ to close it at once. Hold the pointer on them and they stay.",
        "Nothing is lost: everything that happened is still in Events.",
      ],
    }],
  },
  // runtime/space/age/theirSpace.js; Game/Space/galaxy/RegionCard.jsx, stars/SendHere.jsx
  {
    id: "2026-12-their-space-stays-theirs",
    kind: "minor",
    date: "2026-12-31",
    banners: [
      {
        title: "Another people's space is closed",
        items: [
          "No colony can be founded on any world in the space of another people, not only on their home worlds. On the galaxy map it is every region in their colour.",
          "Your people don't fill such a region either, by a door, by spreading or by the Long Bridge. They go round it.",
          "A people you haven't met has its space too. Where you can't settle, one line says why.",
          "The Carina Nebula lies in Hurn space, and it can't be won from them yet.",
          "The Sun's region and every star near the Earth stay free. The regions and colonies you have already stay yours.",
        ],
      },
    ],
  },
  // GameUI/choose/ChooseYou.jsx, runtime/chooseYou.js
  {
    id: "2026-12-who-are-you",
    kind: "minor",
    date: "2026-12-31",
    banners: [{
      title: "Who are you?",
      items: [
        "A new life begins with you: before the first day of Fate: Rise to Power you choose your face, your hair and your name.",
        "You stand there in 3D and change as you choose. There are sixteen faces, twelve haircuts and eleven hair colours.",
        "Want more? The full Editor opens from there, with every face, and with eyes, skin, beard, body and clothes.",
        "You look like that everywhere in the game afterwards, and you can still change it at any time on your You page.",
      ],
    }],
  },
  // runtime/lifeCards/, GameUI/lifeCards/LifeCardsHost.jsx
  {
    id: "2027-01-life-in-cards",
    kind: "minor",
    date: "2026-12-31",
    banners: [{
      title: "Things happen to you",
      items: [
        "Play without AI and small things happen in your life: a neighbour at the door, a wallet on the bus, a letter from your old professor. There are fifty.",
        "Each is a card with a few choices. You find it at the top of your events after a time skip, and with your Advisor.",
        "What you choose counts: your bars, your money, a favour owed, somebody new among your people. The card tells you what it brought.",
        "Many come from what you did: your job, your firm, your robots, your dates. One comes a week at most, and none twice in a year.",
        "Leave a card alone and it goes by itself. It costs you nothing.",
      ],
    }],
  },
  // runtime/aiSwitch.js; Game/AI/gameplay.js simulateTimelineJump
  {
    id: "2027-01-play-without-ai",
    kind: "minor",
    date: "2026-12-31",
    banners: [{
      title: "Play with or without AI",
      items: [
        "You can play without AI and without a key now. Turn it off or on in Settings, AI, at any time: nothing is lost.",
        "Time skips work without it. Your work, money, plans, businesses, wars and elections go on, and so do the big events of the world.",
        "Without AI nobody writes back and no new stories are written. Every place that needs it says so.",
        "What you write under Actions waits on its list, and is played once the AI is on again.",
        "No key yet, or the AI can't answer? The game offers to go on without it, instead of stopping.",
      ],
    }],
  },
  // GameUI/setUpAi.jsx, coverPlace.js, libraryBar.jsx, gameLoadingScreen.jsx, firstSetup.css, apiSetupPrompt.jsx
  {
    id: "2026-12-a-clearer-start",
    kind: "minor",
    date: "2026-12-31",
    banners: [
      {
        title: "A clearer start",
        items: [
          "Where the game says there is no AI to answer yet, a button “Set up the AI” opens the window that helps you add one. It is on top of Settings, AI too.",
          "A new story that comes with an update stands first in the list of scenarios.",
          "The window for a new game speaks of you, one person. The choice of currency says what it is for: countries' money.",
          "Cover pictures show the whole face, and the first pages are in the same letters as the rest of the game.",
        ],
      },
    ],
  },
  // Game/Space/made/battle/rays.js; Game/Space/guns/looks.js beamOf
  {
    id: "2027-01-liss-beams",
    kind: "minor",
    date: "2026-12-31",
    banners: [{
      title: "The Liss fight with light",
      items: [
        "In a battle in space the ships of the Liss fire beams of light now, instead of shells and missiles.",
        "Their guns are lenses between two pearl shells. A beam stands on the gun, burns where it strikes and lights up the hull, and their homing shots bend after their target.",
        "It has a sound of its own. Nothing else has changed: their shots do as much, reach as far and fly as fast as before.",
      ],
    }],
  },
  // Game/Space/zoom/seatsOn.js; runtime/space/age/seats.js
  {
    id: "2027-01-capitals-and-colonies",
    kind: "minor",
    date: "2026-12-31",
    banners: [{
      title: "Capitals and colonies on the map of space",
      items: [
        "Every capital world has a gold star on the map of space: the Earth, a world you made your capital, and the home of each people you have met.",
        "Every colony world has a small gold diamond. Yours have a golden stone, and one that rules itself now has a blue-green one.",
        "The stone in the sign has the colour of the people it belongs to, as on the map of the galaxy. Those of the young peoples are pearls.",
        "You see them from the whole galaxy down to a single world. The home of a people you haven't met stays hidden.",
      ],
    }],
  },
  // runtime/space/age/homes.js noColony; Game/Space/SpaceMap.jsx
  {
    id: "2027-01-homes-stay-theirs",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The aliens' home worlds stay theirs",
      items: [
        "No new colony can be founded on a world where another people lives. Try it, and one line tells you whose home it is.",
        "This holds for your fleets, your Advisor, your governors and the Worldships of the Mother Yard. Every other world of the same star is still free to settle.",
        "Zoom in on such a world and you see its own ground, never your domes and streets. It also keeps its own look when you have a colony near it.",
        "A colony you already have on one stays, with its people and all you built. You run it from its card.",
      ],
    }],
  },
  // Game/Space/fly/mine/, Game/Space/walk/dig/; runtime/space/age/ores.js
  {
    id: "2027-01-mining-by-hand",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Dig for ore yourself",
        items: [
          "Some of the asteroids you fly among have veins of ore in them. Fly up close and hold G: a beam from your ship breaks pieces loose and draws them aboard.",
          "Where you land and get out, a few rocks with ore lie near your ship. Press G for your cutter, and hold the left mouse button to cut.",
          "You find what that world is made of: ice, iron, copper, titanium, rare earth, crystal or platinum. Over Jupiter, Saturn and other giant planets the beam draws helium-3 out of the clouds.",
          "Four pieces make a load in your ship, and a market on a space station buys it. The rarer an ore is, the longer it takes and the more it brings.",
          "How quickly you dig, how many rocks lie where you land and how many pieces make a load can be changed on the Rules & AI page.",
        ],
      },
    ],
  },
  {
    id: "2027-01-off-without-stops",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Taking the helm, without the stop",
      items: [
        "Pressing \"Fly home\" or \"Fly\" no longer holds the whole game up while your ship is made ready.",
        "The first moments above a world run smoothly, also with a large space station there.",
        "The same goes for steering one of your fleets.",
        "Everything looks as it did.",
      ],
    }],
  },
  // What an open route can bring is reckoned before it is told (GitHub report 368).
  {
    id: "2027-01-routes-say-what-comes",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Supply routes say what really comes",
        items: [
          "A colony that is short of something keeps its warning when you open a supply route from a star that has nothing to spare.",
          "It says that goods come every month only where the other star can send all that is missing.",
          "A route that has nothing to send says so in the list of routes.",
          "The list of your ships says which station a docked ship is in. It used to say that it stood on the ground of the world below.",
        ],
      },
    ],
  },
  // Reports 365, 369 and 370: runtime/schedule.js withLastWeekCopied and endsBeforeItStarts, schedule.jsx Form
  {
    id: "2027-01-copy-week-keeps-times",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your week, copied whole",
      items: [
        "Copy my last week keeps the exact time of each plan. A plan at 10:15 used to come over as in the morning.",
        "Two plans in the same morning or afternoon are both copied. Only the first was.",
        "In Your days, an Until that lies before its From is no longer saved, and the form tells you so.",
      ],
    }],
  },
  // runtime/space/coins.js, age/credits.js; Game/Space/ChangeMoney.jsx
  {
    id: "2027-01-space-pays-in-credits",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Space has money of its own",
        items: [
          "Everything in space is paid and earned in credits now: ships, crews, jobs, colonies, stations, space research, superweapons and great works. A Freighter is 120,000 cr where it was £120m.",
          "What you pay and earn on the Earth stays in the money of home: rockets, satellites, your launch site, and what countries buy from you.",
          "Your credits stand on the Space screen. Change money there, into credits or back, as often as you like. 1,000 cr is worth £1m, and changing is free.",
          "If you haven't enough credits for a ship or a station, you can change what is missing right there.",
          "In a game you have already begun, everything you own stays yours. You begin with no credits: change some money when you need more than space brings you.",
        ],
      },
    ],
  },
  // Game/Space/fly/planet.js, land/scene.js, walk/groundLook.js; Flight.jsx (sharpness.js)
  {
    id: "2027-01-smoother-way-down",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Smoother flying near planets",
        items: [
          "Flying towards a planet and fast over its ground is lighter work for your graphics card, most of all over flat land. It looks the same.",
          "On a slower computer the game now finds the right sharpness while you are still on your way in, not only once the ground is ready.",
        ],
      },
    ],
  },
  {
    id: "2027-01-landing-without-stops",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Down to a world and out of the ship, without the stops",
      items: [
        "The small freeze as your ship touches down is much shorter. The game saves itself at that moment, and now does it in small pieces.",
        "Getting out of the ship no longer holds the game up.",
        "The way down is smoother too, above all on worlds with lava, water or lamps.",
        "Every other time the game saves itself is lighter as well.",
        "Everything looks as it did.",
      ],
    }],
  },
  // Game/Space/zoom/oddSuns.js jewel, runtime/space/age/farStars.js OWN
  {
    id: "2027-01-two-suns-of-the-liss",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The two suns of the Liss",
      items: [
        "The Liss have two suns now, a blue one and a green one. They circle each other with a clear gap between them.",
        "You see both on the map, from your ship, from their station and in the sky over their world.",
        "By day the light on their world is white, no longer orange.",
      ],
    }],
  },
  // Game/Space/stations/beyond.js, Game/Space/world/homesGl.js
  {
    id: "2026-12-worlds-from-their-ports",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Their own worlds, seen from their stations",
      items: [
        "From the station of each people you have met, their own world hangs outside the window now. It was a plain planet before, whoever lived there.",
        "The world of the Liss is sharp from close by: shallow seas with reefs and sandbanks, green islands with hills, woods and beaches, and single clouds.",
        "You see the same as you fly down to the Liss, where there was only white haze.",
        "The world of the green Liss is green much farther north and south.",
        "The rim of a planet seen from a station is smooth, not a row of small steps.",
      ],
    }],
  },
  // A film of a superweapon on the map lasts as long as it should on a slow computer (zoom/owed.js).
  {
    id: "2027-01-films-in-time",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Superweapon films in time",
        items: [
          "The film of a superweapon at work over a world now lasts as long as it should on a slow computer. It could take minutes.",
          "The same goes for a ship you see flying from one world to the next on the map.",
          "On a quick computer the films play just as they did before.",
        ],
      },
    ],
  },
  // Game/Space/fly/star.js, walk/oddSky.js, stations/beyond.js
  {
    id: "2027-01-stars-in-their-colours",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Stars that keep their colours",
      items: [
        "The stars of other systems keep their own colours when you look at them from your ship, from the windows of a station and from the ground.",
        "You can see their surface now. The bright ones used to be a flat white patch.",
        "Two stars that touch look like two when you fly up to them, and no longer like one yellow ball.",
      ],
    }],
  },
  // Space/open/tiles.js `was`, open/bog.js, open/height.js `dale`, walk/lava.js `melt`.
  {
    id: "2027-01-same-land",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Planets keep their shape as you fly closer",
      items: [
        "Venus and other worlds of lava: the rivers and lakes you see from above are the same ones down on the ground. No more ridges rise out of them.",
        "Lava looks right from far and near: smooth and bright from high up, with drifting sheets of dark crust lower down, and plates with glowing cracks when you stand beside it.",
        "On all planets hills, cracks and rocks no longer pop up in front of you on the way down. What is too small to see from high up grows in slowly, and so does the light on it.",
        "Tall spikes of ice and slate, and rock towers in canyons, can be seen from much further off.",
      ],
    }],
  },
  // scripts/scenarios/testing-mode.mjs
  {
    id: "2027-01-testing-mode",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "A scenario for testers",
      items: [
        "Fate 1.2 testing mode is on the Community page, for anybody who looks for bugs. It starts like Fate: Rise to Power 1.2.",
        "Dev mode is on from the first day, and a ship of your own is ready.",
        "You have met every alien people already, so you can fly to all of their worlds.",
      ],
    }],
  },
  // Reports 346 and 347: GameUI/tabInside.js, settings.jsx Toggle.
  {
    id: "2027-01-settings-by-keyboard",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Settings by keyboard",
      items: [
        "Tab stays inside Settings now. It used to go on to the buttons of the game behind it, and could open the Phone or your own page.",
        "A screen reader is told whether each switch in Settings is on or off.",
      ],
    }],
  },
  // Game/Space/fly/battle: gas.js, debris.js, fire.js, models.js.
  {
    id: "2027-01-battles-look-real",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Battles in space look real",
      items: [
        "A shot is a sharp bolt with fire bursting out of the gun, and it lights up the hull beside it.",
        "A shield flashes where it is hit: thin waves and small lightning run over it from there.",
        "Hits leave burnt holes in large ships, right where they struck. They glow, then cool.",
        "An exploding ship burns in several places, throws burning pieces and leaves smoke that thins away.",
        "Wrecks show their decks and rooms inside, and plates and frames drift round them for a while.",
        "Missiles are real missiles now, with a flame and a trail.",
      ],
    }],
  },
  // Game/GameUI/evening/eveningMoves.js, SceneMaker/js/stage/shot.js
  {
    id: "2027-01-an-evening-looks-like-one",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "An evening looks like an evening",
      items: [
        "Whoever you spend the evening with stands, talks and moves like somebody who is there: they turn to you, shift their weight, and their hands rest on something.",
        "Lamps light the room now, and what is behind the two of you is a little out of focus.",
        "The camera comes nearer, follows whoever gets up, and cuts nobody's head off.",
        "Friends who are there too sit down with you if there is a free seat, and no longer stand in front of you.",
      ],
    }],
  },
  // The cards on the map of space: Space/near/ (cardPlace.js, NearCard.jsx), Space/Fleets.jsx
  {
    id: "2026-12-cards-you-can-move",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Move and stretch the cards in Space",
      items: [
        "Take a card on the map of space by its name and put it where you like. Drag one of its two lower corners to make it larger or smaller.",
        "The next card opens where you left the last one, as large as you made it. The arrow at its top puts it back.",
        "Opened, a card is wide and low now, with what is on it side by side, instead of one long column. The line at its top folds it away.",
        "A fleet’s card shows every order once, with a picture. What its ships can’t do is one small line under them.",
        "On a phone, what you press on a fleet’s card opens right under it, and the card can be folded from anywhere on it.",
      ],
    }],
  },
  // Game/Space/fly/shots.js
  {
    id: "2027-01-shots-from-the-guns",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Shots come out of the guns",
        items: [
          "Every shot leaves the gun you see on your ship. Shots used to begin behind the ship, or in the air ahead of it.",
          "They fly to where your ring points, also in a sharp turn and at full speed low over the ground.",
          "This goes for every ship and every design of your own, over a world, in space and in a fight.",
          "The Splinter's beam can be seen over the ground too, from its open blades to where it burns.",
          "What drifts where a pirate ship broke up comes aboard at full speed too. With few pictures a second it could hang beside your ship for ever.",
        ],
      },
    ],
  },
  // electron/strayKeys.cjs, electron/lastRun.cjs
  {
    id: "2027-01-the-window-stays",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The game no longer closes while you fly",
      items: [
        "On Windows, pressing Ctrl together with W, the key that flies you forward, closed the whole game at once. It no longer does.",
        "Ctrl with R no longer loads the game again in the middle of a fight, and Ctrl with M no longer puts the window away.",
        "If the game ever ends all by itself, its log says so the next time you start it, with what you were doing and how much memory was in use.",
      ],
    }],
  },
  // Space/walk/scene.js (goesBy), walk/green.js (manyWide), walk/shops.js, SpaceMap.jsx (useShows), zoom/landsOn.js
  {
    id: "2026-12-colonies-run-easily",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Colonies and the Space map run more easily",
      items: [
        "In your colonies, walking about asks far less of your computer: what stands round you is no longer set out again for every other picture, only when you have gone somewhere.",
        "Trees, bushes and the insides of shops behind your back are left out until you turn round.",
        "Over a world on the Space map, its colonies and borders are worked out when they change, not for every picture.",
        "On the world of the lost machines, and on the map of the Earth while time runs with the seasons shown, your computer has less to do, too.",
        "Everything looks as it did.",
      ],
    }],
  },
  // Reports 326 and 327: libraryBar.jsx handleSave, ScenarioStartingConditions.jsx, runtime/gameDates.js canKeepGameDate.
  {
    id: "2027-01-real-days-only",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Editing a game's date",
      items: [
        "A day that isn't on the calendar, such as 31 February, is no longer saved. The editor tells you, and the game keeps its old date. Before, play began on another day.",
        "In your own life's game, the box with your name in it says Who you play. It said Player Country.",
      ],
    }],
  },
  // The way into a harbour went by the plain wheel's shape, so that a ship flew through the fins of the Liss.
  {
    id: "2027-01-docking-round-the-station",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Your ship docks round the station, not through it",
        items: [
          "Your ship now finds a free way round a station and in through the open harbour, from wherever you start.",
          "The stations of every people are solid just as you see them: fins, spokes, rings and towers. Nobody flies through them any more, however fast.",
          "While you fly close to a station or dock, the view stays on your side of its walls.",
        ],
      },
    ],
  },
  // Game/Space/fly/battle/crates.js, Loot.jsx; runtime/space/age/loot.js
  {
    id: "2027-01-pirates-drop-loot",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Pirates leave loot behind",
        items: [
          "When a pirate ship breaks up near you it can leave containers behind. Each has a small light. Fly close to one and it comes aboard.",
          "Inside are goods, a strongbox with credits, or a weapon or armor for your ship. A bigger ship leaves more, and a flagship always leaves a weapon or armor.",
          "Weapons and armor come in grades from common to fabled. A card shows what each one does beside what your ship carries now.",
          "Their base holds the largest haul. Win there and it drifts in front of you.",
          "When your hold is full you choose what to keep and what to leave.",
          "Fleets of yours that beat pirates without you bring a share home.",
        ],
      },
    ],
  },
  // Weapons and armor for the ship he flies himself (runtime/space/age/gear.js, Game/Space/fly/arsenal; docs/integration/worlds/ship-weapons.md).
  {
    id: "2027-01-arm-your-ship",
    kind: "major",
    date: "2026-12-30",
    banners: [{
      theme: "hardPoints",
      scene: "weapons",
      title: "Seven weapons for your ship",
      lead: "Fit up to three of them beside your ship's own gun. In a battle, X or the wheel changes between them, and F or the right button fires. On a phone they have buttons of their own.",
      sections: [
        { heading: "Rail gun", icon: "swords", picture: "rail", items: ["Hold to charge, let go to fire. It goes through every ship in its line."] },
        { heading: "Swarm missiles", icon: "swords", picture: "swarm", items: ["Hold to mark up to eight ships, let go, and each gets a missile."] },
        { heading: "Scatter gun", icon: "swords", picture: "scatter", items: ["Sixteen hot pellets at once. Terrible close up, useless from afar."] },
        { heading: "Mines", icon: "swords", picture: "mines", items: ["You drop them behind you, and they go after whoever comes near. Five can be out at once."] },
        { heading: "Engine breaker", icon: "swords", picture: "breaker", items: ["Lightning that leaps from ship to ship, eats their shields and shuts engines and guns down for five seconds."] },
        { heading: "Torpedo", icon: "swords", picture: "torpedo", items: ["One slow, heavy torpedo with a very large blast, for the largest ships."] },
        { heading: "Gravity well", icon: "swords", picture: "well", items: ["It drags every ship near it into one heap for three seconds, then bursts."] },
      ],
    }, {
      theme: "hardPoints",
      scene: "armor",
      title: "Armor for its hull",
      lead: "One armor at a time, and you can change it whenever you like. Your weapons and armor are on the card of your own ship, under Fleets. How many weapons fit, and how many mines can be out, is on the Rules & AI page, where you can change it.",
      sections: [
        { heading: "Plate armor", icon: "wall", picture: "plate", items: ["Half as much hull again. Your ship turns a little slower."] },
        { heading: "Charged armor", icon: "wall", picture: "charged", items: ["Half as much shield again."] },
        { heading: "Mirror armor", icon: "wall", picture: "mirror", items: ["Beams do half the harm."] },
        { heading: "Layered armor", icon: "wall", picture: "layered", items: ["Missiles, heavy shells and blasts do a third less."] },
        { heading: "Mending armor", icon: "wall", picture: "mending", items: ["Your hull mends itself between hits."] },
      ],
      items: [
        "What most of them are",
        "A fifth stronger",
        "Almost half as strong again, and quicker to load",
        "Nearly twice as strong. Three in a hundred are like this",
      ],
      button: "To your ship",
    }],
  },
  // Game/Space/stations/Trade.jsx; runtime/space/age/goods.js, credits.js, buying.js
  {
    id: "2027-01-markets-in-space",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Buy cheap, fly far, sell dear",
        items: [
          "The market on a space station has a new window, with fourteen new goods: ores, ice, crystal, helium-3, medicine, electronics and more, each with its picture.",
          "Every station sells what comes from near it and pays well for what it lacks. The market tells you where else they pay well for a thing.",
          "Prices move as you trade: what you buy gets dearer there, what you sell gets cheaper, and it wears off with time.",
          "Markets use credits. You can change money into credits and back at any market, at the same rate both ways.",
          "Your ship carries 20 loads. The market shows how many you have on board and what you paid for them.",
        ],
      },
    ],
  },
  // Game/Space/fly/found.js LIVED, battle/models.js
  {
    id: "2027-01-ships-that-have-flown",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Your ships have flown a few miles",
        items: [
          "Your own ships and your fleet no longer look fresh out of the box: their paint is faded, streaked with dust and chipped down to the metal at its edges.",
          "You see it from the pilot's seat, in battle, and when your ship stands on the ground.",
          "Your fighters have real engines, with blades around a hot heart.",
        ],
      },
    ],
  },
  // In a narrow window the buttons at the top lay over the speed, and the box of a job over the clock.
  {
    id: "2027-01-flying-on-a-phone",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Flying on a phone: nothing lies over the speed",
        items: [
          "In a narrow window or on a phone, the Map button no longer covers how fast and how high you fly.",
          "The box with a job begins below the clock now, so the pause button is free.",
          "On a touch screen the buttons at the top no longer name keys, which leaves more of the picture to see.",
        ],
      },
    ],
  },
  // GameUI/power/WarsTab.jsx, WarGlance.jsx, WarPart.jsx; runtime/warGlance.js; PoliticalMap/warScene.js, WarBox.jsx
  {
    id: "2027-01-wars-at-one-look",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Wars you can read at one look",
        items: [
          "The Wars page in Power says who is stronger, what each side is doing and why ground changes hands or doesn't.",
          "It tells you your best move and why. Press \"Do it\" and the order is given.",
          "Attack, Hold, Fall back and Send help are four plain buttons. Every other order is still there under \"More orders\".",
          "On the map, an orange line shows where the two sides meet. Its teeth point the way an attack goes.",
          "After you pass time, the war says what changed since then, and at its end who won and what they hold.",
          "From a country at war on the map, \"Give orders\" takes you straight to the war.",
        ],
      },
    ],
  },
  // GameUI/menu/ownPages.js, Menu.jsx, chat.jsx's bar.
  {
    id: "2026-12-fate-on-the-bar",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Fate, on the bar",
        items: [
          "All your buttons stand on one line at the bottom now. The second line is gone.",
          "Fate is new, right after Business: your Powers, The Mirrors, Your three lives and Your legend are in it. Love life stands beside it.",
          "On a phone they are on the same bar. Push it sideways to reach them.",
          "In a narrower window the maps turn into pictures first, so that your own pages keep their names.",
        ],
      },
    ],
  },
  // SceneMaker/js/small/index.js, stage/stage.js readyRoom.
  {
    id: "2027-01-last-picture-without-stops",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The end of a scene, without the long stop",
      items: [
        "The moving picture at the end of a scene no longer holds the game up while the two of you get dressed and the room is drawn.",
        "The picture itself looks as it did.",
      ],
    }],
  },
  // Game/GameUI/you/HomesNear.jsx; runtime/homesNear.js, homeRise.js.
  {
    id: "2026-12-homes-near-you",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "A home between the room and the warehouse",
      items: [
        "You, Properties has homes near you: a studio, a one-bedroom flat or a terraced house, to rent or to buy.",
        "Each says what it costs and what you would have left over each month, living there.",
        "A better home holds bigger parties. In a house, your staff get a little more done.",
        "Move out of a home you rent and it is given up. One you bought stays yours.",
      ],
    }],
  },
  // Game/GameUI/you/WorkAndStudy.jsx, plan/WeekPage.jsx, moneyLasts.jsx; runtime/workAndStudy.js.
  {
    id: "2026-12-work-near-you",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Find a job, take a course",
      items: [
        "You, Work and study lists jobs going near you, full-time and part-time, with the pay, the hours and what each asks of you. New ones come every month.",
        "A month in a job makes you a little better at what it takes: warehouse work builds Fitness, sales work Business.",
        "Seven evening courses, from boxing to programming. Pay the fee and see how far you are; you gain when you finish.",
        "Planning your week, put the same thing on several days at once, and on every week from now.",
        "When your money is running out, the month's report and Business, Money say how long it lasts, and take you to the jobs.",
      ],
    }],
  },
  // Game/Space/zoom/oddSuns.js flat_, touching
  {
    id: "2027-01-flattened-stars-among-their-worlds",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Flattened stars sit right among their worlds",
      items: [
        "Achernar and the other stars that spin themselves flat are blue-white now, as stars that hot are. Most of one used to be orange.",
        "Such a star and its ring of gas lie the same way as the paths of its worlds. They used to lean across them.",
        "Two stars that touch go round each other the same way as their worlds go round them.",
      ],
    }],
  },
  // On a slow computer the way to a world took up to a minute, and its card waited for the end of it (report 298).
  {
    id: "2027-01-card-comes-soon",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Slow computers reach a world sooner",
        items: [
          "On a slow computer, the way to a world or a star in space no longer drags on for up to a minute.",
          "The card of the world, with everything you can do there, comes as soon as on a quick computer.",
        ],
      },
    ],
  },
  // Game/Space/fly/battle/models.js MIRRORED, THROAT, spun
  {
    id: "2027-01-alien-ships-out-of-the-dark",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Alien ships step out of the dark",
        items: [
          "The dark ships of alien peoples no longer vanish against black space: their hulls mirror the planet below, the Sun and the Milky Way.",
          "Their engines are real engines now, with blades around a white hot heart, where a flat ball of light used to be.",
          "The black discs of the Ennu shine like turned metal.",
        ],
      },
    ],
  },
  // Game/Space/fly/battle/wits.js, readings.js
  {
    id: "2027-01-pirates-that-fight-back",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Pirates put up a real fight",
      items: [
        "Pirates fly better: they take turns, come from the side, swerve out of your sights, cover each other, and fall back when they are badly hit.",
        "One ship is always your target. T takes the next one, and a gold ring shows where to aim to hit it.",
        "Dodge with C, or press A or D twice. Your ship rolls aside, and missiles lose you.",
        "Your shield and hull stand round your ship, arcs show where each hit came from, and red arrows show who is after you.",
        "Your own fighters go first for whoever is after you. A band of small ships no longer runs when its first ship is shot down.",
        "On a phone or tablet you fly a battle with your thumbs: a stick to steer, and buttons to fire, dodge and choose a target.",
      ],
    }],
  },
  // Game/Space/fly/battle/battle.js, Game/Space/fly/design.js
  {
    id: "2027-01-fairer-space-fights",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Fairer fights in space",
        items: [
          "A ship of your own design now fights with the hull and the shield you gave it. Before, every design held only as much as a Kestrel.",
          "Beams stop at the ground, and your aim no longer goes to a ship that is hidden behind a world.",
          "You can't fly through a gunboat or a larger ship any more, however fast you go.",
          "Ships that you tell to hold stay where they are. Some of them flew back to where the fight began.",
          "Once the last enemy is gone, nothing that still flies about can bring you down.",
          "A key that you let go is always let go. Your ship could fly on by itself after Ctrl or Alt was pressed too.",
        ],
      },
    ],
  },
  // SceneMaker/js/player.js, stage/stage.js goTo.
  {
    id: "2027-01-an-evening-without-stops",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "An evening with somebody, without the long stops",
      items: [
        "Spend the evening no longer stands still while the two of you get dressed and the room is drawn.",
        "Sit down together, Dance, Hug and Kiss begin right away. Each of them used to hold the game up for a second.",
        "The same goes for every other scene of your game that shows the two of you.",
        "Everybody looks as they did.",
      ],
    }],
  },
  // Game/Space/fly/battle/models.js, ships/fleetShips.js PIRATES, hideout/ships.js
  {
    id: "2027-01-pirate-ships-of-real-plates",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "The pirates' ships look real",
        items: [
          "The pirates' raider, gunboat, warship and flagship are built anew, plate by plate, from other people's ships.",
          "Their paint flakes and rusts, their pipes lie open, their windows are lit and their engines glow.",
          "You see the new ships in every fight with them, and hanging in their hideout.",
          "They are as large, as fast and as dangerous as before.",
        ],
      },
    ],
  },
  // Game/Space/fly/battle/models.js createHulls, battle.js flyShots
  {
    id: "2027-01-lighter-battles",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Lighter battles in space",
        items: [
          "The largest battles ask far less of your graphics card: ships behind you, and shades that fall nowhere near you, are no longer worked out.",
          "With hundreds of shots in the air a battle takes about half the work it did. How it looks and how it ends stay the same.",
          "Flying with a fleet, or near one, asks far less of your graphics card too.",
        ],
      },
    ],
  },
  // runtime/freezeLog.js, runtime/useDoing.js.
  {
    id: "2027-01-freezes-in-the-log",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The log writes down every freeze",
      items: [
        "When the game stands still for half a second or more, the log now notes when, for how long, what the game was doing, its version and the name of your graphics card.",
        "These notes stay on your device and are sent nowhere. They hold nothing from your story, and no names from it.",
        "To pass them on after a freeze, open Settings, Advanced, Diagnostics and press Save log file.",
      ],
    }],
  },
  // Space/walk/scatter.js `trunk`, `clear`, `inside`; land/scene.js `freed`.
  {
    id: "2027-01-solid-trunks",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Tree trunks on planets are solid",
      items: [
        "On green planets with strange trees of their own, you no longer walk through the trunks. You walk round them.",
        "Crowns, leaves and small plants don't stop you.",
        "You always get out: from between the trees, and from your ship when it stands in a wood. Your ship lands among them as before.",
      ],
    }],
  },
  // A great day says 'reached' where the player only flew to a world (space/age/legend.js).
  {
    id: "2027-01-reached-or-stood",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Reached, or stood on",
        items: [
          "If you only flew to a world in your own ship, your legend says that you reached it. Once you get out and walk there, it says that you stood on it.",
          "Great days you already have stay as they are.",
        ],
      },
    ],
  },
  // runtime/jumpDates.js (jumpDaysFor), GameUI/time.jsx
  {
    id: "2026-12-months-by-the-calendar",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "A month is a month",
        items: [
          "“1 month” on the Timeline goes to the same day of the next month: from 1 January to 1 February. It was always 30 days.",
          "From the 31st it goes to the last day of a shorter month.",
          "“1 year” goes to the same day of the next year, in a leap year too. So do months and years you type in yourself.",
          "Money still counts by the day, so a month of 31 days costs and earns a little more than one of 28.",
        ],
      },
    ],
  },
  {
    id: "2026-12-the-town-in-its-country",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "The right Cambridge",
        items: [
          "A home or a shop of yours in Cambridge, Canada counts as Canada when time skips. Before, it counted as England.",
          "That goes for every town whose name another country has too, when you write the country behind it.",
        ],
      },
    ],
  },
  // Game/Space/cities/inCity.js, walk/finish.js, talk/night.js: programs made beside the game
  {
    id: "2026-12-alien-cities-without-stops",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Fewer stops in the cities of other peoples",
      items: [
        "Walking in the cities of the Hurn, the Ouranth, the Ordin, the Kessari, the Naiun, the Velune and the green Liss should stop less: when their people come, when the lamps are lit at dusk or go out at dawn, and as you come in.",
        "Their people are seen once they are ready, so the last of them may come a moment later than before.",
      ],
    }],
  },
  // Report 306: SceneMaker/js/main.js hands the game's downloads on.
  {
    id: "2027-01-save-as-a-file",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Save as a file gives you the file",
      items: ["In the Editor, Save as a file gives you the file of a person or a scene. It said the file wasn't saved."],
    }],
  },
  // Report 162: runtime/character.js onHimText.
  {
    id: "2027-01-one-beanie-on",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "One beanie at a time",
      items: ["When you own two of something and put it on, your Advisor is told you are wearing one of them, not both. You can read it in Equipment, under Your Advisor is told."],
    }],
  },
  // people/mouth.js MIEN: brows and the corners of the mouth on the ready-made heads
  {
    id: "2026-12-faces-show-more",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Faces show more than a smile",
      items: [
        "The ready-made faces can now look serious, cross, sad, worried and surprised. Their brows move and the corners of the mouth can hang. Before, they could only smile and shut their eyes.",
        "You find these under Expression in the Editor. People with such a face show them in scenes too.",
      ],
    }],
  },
  // Eight more of page/cast.js, by the words on their cards
  {
    id: "2026-12-they-look-as-their-page-says",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "They look as their page says",
      items: [
        "Eight women of Rise to Power now look the way their page describes them: Imogen Thursfield, Saskia Lowther-Hale, Clemency Ashworth, Harriet Penrose, Delphine Marchbank, Katya Voronova, Ingrid Lindqvist and Livia Marchetti. Before, their looks were drawn by chance.",
        "It is so in games you have already begun, too. A look you have saved for one of them stays as you made it.",
        "In the Editor they are under Made for you, so you can start from them or change them.",
      ],
    }],
  },
  // GameUI/settings.jsx (rowStatus), AI/providerConfig.js (entrySetupMissing)
  {
    id: "2026-12-ready-means-ready",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Settings says when an AI has no key",
        items: [
          "Under Settings, AI, a model whose key was never filled in no longer says “Ready”. It says what is missing, from the start.",
          "The same for your own server, when its address is still empty.",
        ],
      },
    ],
  },
  // Pressing a star's name on the map of the near stars, and a press on two stars that stand very close (zoom/zoomView.js).
  {
    id: "2027-01-press-a-stars-name",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Press a star by its name",
        items: [
          "A press on a star's name goes to that star. Before, a press on Alpha Centauri could take you to Proxima Centauri.",
          "Two stars of yours that stand close together both show their names, where there is room.",
        ],
      },
    ],
  },
  // Names that were hidden or covered on the map of the galaxy (zoom/zoomView.js, zoom/shipsOn.js).
  {
    id: "2027-01-names-on-the-galaxy",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Names on the map of the galaxy",
        items: [
          "The name of a great people stays on its regions, also when your ships or superweapons stand close by.",
          "Your own ship no longer lies over the name of the superweapons that stand at the same star.",
        ],
      },
    ],
  },
  {
    id: "2026-12-who-leads-abroad",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "The right people lead abroad",
        items: [
          "Kim Jong Un goes on leading North Korea after 2019. A new head of state used to push him out, unseen.",
          "Portugal, Thailand, Mongolia, Romania and others are led by their Prime Minister also after a new president or king.",
          "A former leader is remembered by the title they really had.",
        ],
      },
    ],
  },
  {
    id: "2026-12-who-left-their-job",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Who really holds the job",
        items: [
          "A country's politics page goes by who holds each office today. Years into a game it still had Theresa May as Home Secretary and Manuel Valls as Prime Minister of France.",
          "Whoever led a country and doesn't now is shown as a former leader, however many years have passed, there and on the network.",
          "When somebody else takes over a party, its old leader is no longer shown as leading it.",
        ],
      },
    ],
  },
  {
    id: "2026-12-a-party-on-the-ballot",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Your party is on the ballot",
        items: [
          "A party you found is on the ballot of every general election, however many bigger parties there are. In the Netherlands it was left out for good.",
          "Standing for \"the Liberal Party\" in Canada or \"the National Party\" in Australia joins the party you mean. It used to make a rival of it.",
          "You can lead those parties too, by the same plain name.",
        ],
      },
    ],
  },
  {
    id: "2026-12-votes-after-the-big-ones",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "The votes after the big ones",
        items: [
          "France: the party of Emmanuel Macron stands in every later election. Before, the party that governed was missing from the vote of 2027 and from every seat you stood for after 2017.",
          "France's parties stand as the first rounds of 2017 and 2022 really went. The party you lead keeps who backs it.",
          "Nobody has a third term as President of America or France any more: in a long game Donald Trump won in 2028, 2032 and 2036 too. That goes for the others, never for you or whoever you put up.",
          "Whoever wins more than half of the seats in Britain in 2017 has won the election, and is no longer said to come first in it.",
        ],
      },
    ],
  },
  {
    id: "2026-12-who-stays-in-the-white-house",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Who stays in the White House",
        items: [
          "If you are President of the United States already, or put somebody else there, the news of the 2016 election no longer says that the winner takes office in January. It says who stays President.",
          "Who sits there was right before: whoever you saw into the office keeps it. Only the sentence was wrong.",
        ],
      },
    ],
  },
  {
    id: "2026-12-businesses-stay",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Your businesses stay where they are when you move",
        items: [
          "When you move to another country, the businesses you have at home stay there. Before, they moved with you without a word: a café in Galway could end up on Nauru.",
          "So they keep their customers. Before, they lost the market they had: with a move from a big country to a small one, a business online grew far more slowly from then on.",
          "What you begin after the move is in your new country, and you can open those you have there as in any other.",
        ],
      },
    ],
  },
  // Game/Space/open/isle.js, open/tide.js, walk/drownedTown.js, walk/columns.js, world/homesGl.js.
  {
    id: "2027-01-naiun-home-world",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Land over the city of the Naiun",
      items: [
        "Once you have met the Naiun, every place to land on their world is a low island of dark rock in one great sea, and the night there is lit from below.",
        "Their city shines up through the water beside the island: towers, trees and lamps, bent by the waves. You see it from the shore and from the air.",
        "Black six-sided columns stand along the shore like the pipes of an organ, and small lights live in the pools between the rocks.",
        "From space, chains of lights run through their sea on the night side.",
      ],
    }],
  },
  // Game/Space/zoom/zoomView.js roomFor, watches
  {
    id: "2027-01-a-world-breaks-in-full-view",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "A world breaks before your eyes",
        items: [
          "When the Sunderer destroys a world, the picture stays still and the world stays large. It used to shrink and swell, and its card jumped across it.",
          "Its name says what is left of it only once it has broken.",
        ],
      },
    ],
  },
  // heads 316 to 331, tools/scene-maker-heads/blend
  {
    id: "2027-01-walk-without-stops",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "A colony opens for a walk without the long stops",
      items: [
        "Walk here opens your colony in smaller steps: streets, houses, machines and people come without the page catching in between.",
        "The shops you can look into light up while you walk, without a stop.",
        "On stations and in colonies nothing catches any more when a lamp goes on, somebody comes in or your ship is being mended.",
        "Everything looks as it did.",
      ],
    }],
  },
  // Game/Space/yearsGoing.css
  {
    id: "2027-01-months-in-space-to-read",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "While time passes in space you can read what happens",
        items: [
          "When a month or more in space goes by, the box with the month and the news stands in the middle of the map. It used to lie half behind a card.",
          "On a phone it stands under the date. There it could not be seen at all.",
        ],
      },
    ],
  },
  // Game/Space/zoom/zoomView.js berthOf
  {
    id: "2027-01-weapons-keep-their-place",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Your superweapons keep their place",
        items: [
          "When you send one of your superweapons off, the others beside that star stay where they are. They used to jump to its other side.",
          "One that comes to a star takes a free place beside it.",
          "Close to a world you can press all of the middle of a superweapon to pick it. Before, only a small spot of it worked.",
        ],
      },
    ],
  },
  // Game/AI/main.jsx (withoutFiledNote); PoliticalMap/paint.js; useEscape.js, time.jsx.
  {
    id: "2026-12-a-clean-start",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "A new life starts with a clean record",
      items: [
        "What you fill in on the first form is written down once. It was filed a second time as if you had typed it, and the record of changes began every new game with \"Not saved\".",
        "On the map, the name of the country you live in no longer stands across the name of the country beside it.",
        "Escape closes Events too, after whatever you opened last.",
        "In the Timeline, Go stays grey for a number of days that isn't more than none.",
      ],
    }],
  },
  // Game/Space/walk/outdoors.js, walk/strewn.js, open/tiles.js levelAt, open/glacier.js, runtime/space/age/homeLandings.js.
  {
    id: "2027-01-stones-and-shores",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Stones, seas and ice sit right on other planets",
      items: [
        "Stones on slopes lie in the ground. Before, many of them stuck out with one side in the air.",
        "Worlds with one great sea: every landing place is on dry land now. Some lay under water, and your ship hung over the waves there. A colony or ship you had at such a place moves with it.",
        "The sea no longer climbs the foot of steep cliffs in bright green patches.",
        "On steep ice the bare ice ends raggedly in the snow, not in dark teeth and diamonds.",
      ],
    }],
  },
  // The stand-in of the Editor made ready beforehand is not seen
  {
    id: "2026-12-no-stranger-in-the-editor",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Nobody else stands in for them",
      items: [
        "When you opened the Editor for somebody in your game, a woman in a green dress could stand there under their name until they were loaded. Now you see nobody until the right person is dressed.",
        "On a slow connection, \"Getting them dressed\" stays on the screen until they are there. It used to go away after nine seconds and leave you with an empty room.",
      ],
    }],
  },
  // SceneMaker/js/people/heads.js STUBBLE (docs/integration/heads/light-stubble.md).
  {
    id: "2027-01-light-stubble",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Stubble in the colour of light hair",
      items: [
        "Men with white, grey or blond hair have real stubble now: single short hairs with the skin between them, instead of a pale patch round the mouth and chin. Dark stubble and longer beards are as they were.",
      ],
    }],
  },
  // Report 281: SceneMaker/js/page/extras.js asNow.
  {
    id: "2027-01-parts-as-they-are",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your own parts are kept as you made them",
      items: [
        "In the Editor, Keep it now keeps a part with the colour you just picked and the corners you just pulled. They were lost when you used it again.",
        "Copy does the same.",
      ],
    }],
  },
  // SceneMaker/js/move/mover.js, move/pair.js, people/people.js, people/steps.js, page/page.js.
  {
    id: "2027-01-dressed-smoothly",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "People get dressed without holding up the game",
      items: [
        "In Make a scene, the page no longer catches while the small pictures of Talk, Hug, Dance and Kiss are drawn of the two of you.",
        "Wherever people appear, in the Editor, on a station or in a town, their clothes, hair and faces are put on in smaller steps, so that the game goes on meanwhile.",
        "Everybody looks as they did.",
      ],
    }],
  },
  {
    id: "2026-12-called-by-any-name",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Called by any name",
        items: [
          "The United States, the UK, Holland: a country is now the same country however your Advisor or the story writes it. An army you sent against \"the United States\" could stay at home before.",
          "Standing to lead \"the Labour Party\" no longer founds a second Labour Party.",
          "What happens in \"the North East\" or in \"Yorkshire, United Kingdom\" is felt there, and in the whole country.",
          "On the Net, \"banks and power\" are both of them, and religions find \"Leeds, United Kingdom\" on the map.",
          "What you do for a side in secret stays secret when your Advisor writes \"Yes.\" with a full stop.",
        ],
      },
    ],
  },
  // Game/PoliticalMap/PoliticalMap.jsx BARS, alongRow; whereLeft.js startOver; runtime/space/age/worthNow.js gainsSaid; governmentPortfolio.css.
  {
    id: "2026-12-names-clear-of-the-bars",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The map opens where there is something to see",
      items: [
        "Left on a street of the Atlas, your game opened the next time as an empty sheet of one colour. Now it opens from high enough to see the towns round you.",
        "The names of countries and towns are no longer written through the bars at the top and the bottom.",
        "Where the row with People, Economy and Wars is too long for a small window, the mouse wheel moves it.",
        "What your research does for your companies, your army and your Workshop says the same figure there as under Science, Found. It counted only a part of it before.",
        "On a phone, a large Fortune under Projects is no longer broken over two lines.",
        "One of a thing is said as one: 1 month, 1 vote, 1 soldier.",
      ],
    }],
  },
  // The rest of what-is-sold-is-paid: runtime/amounts.js scoreSaid.
  {
    id: "2026-12-ratings-as-told",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Ratings count as they are told",
      items: [
        "A director the story rates 5 out of 5 is a 5. Before, some ways of writing it made them a 3.",
      ],
    }],
  },
  // Game/Space/weapons/mover.js, runtime/space/age/weapons.js weaponOrders.
  {
    id: "2027-01-to-the-regions",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Get to the regions with the Scythe and the Long Stone",
        items: [
          "Once a superweapon stands by a world, press that world again and the map goes there. It used to do nothing.",
          "There you press the region the Scythe or the Long Stone should strike.",
        ],
      },
    ],
  },
  {
    id: "2026-12-as-old-as-you-said",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "A child is as old as you said",
        items: [
          "A child of six you take in is six. Before, a child told with an age or only a year of birth was written down as born that very day.",
          "The same goes for \"born in June 2013\", \"six months old\" and \"three weeks ago\".",
          "A child whose birthday is already known keeps it.",
        ],
      },
    ],
  },
  {
    id: "2026-12-every-morning",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Every morning is every morning",
        items: [
          "A routine you do \"every morning\" or \"every evening\" now counts each day. It was taken for once a week, so it built a seventh of what it should.",
          "Every other Sunday, every two weeks, the first Sunday of the month, the 1st of each month and quarterly now fall on those days.",
          "\"Every night except Sunday\" leaves the Sunday out.",
          "A routine that begins next Monday begins next Monday, not at once.",
        ],
      },
    ],
  },
  {
    // projectBudgetControls.jsx, projects.jsx, advisor.jsx, advisorTypedRequests.jsx: a person's limit in his own money
    id: "2026-12-your-projects-in-your-money",
    date: "2026-12-30",
    kind: "minor",
    banners: [
      {
        title: "Your projects, in your own money",
        items: [
          "The most a project of yours may cost a month is now asked for and shown in your own money, like its cost. Before, it was in dollars.",
          "You can write it in words too, such as \"300 thousand\".",
        ],
      },
    ],
  },
  {
    // PoliticalMap/timeline.js, PoliticalMap.jsx, paint.js, GameUI/shortDay.js, GameUI/settings.jsx, Map/World.jsx, regions/stats.js
    id: "2026-12-map-and-days-mended",
    date: "2026-12-30",
    kind: "minor",
    banners: [
      {
        title: "The map and its days, mended",
        items: [
          "Look back shows the wars that were going on at the time. Before, they all vanished while it played.",
          "Escape closes Look back, and so does Back on a phone.",
          "Things from other years say their year, in a town's card, your messages, politicians' pages and more.",
          "Settings, Map: Hide country labels works, and the basemap you pick is the one the Atlas shows. What did nothing there is gone.",
          "The map's money colours say a small sum in full, not £0k.",
        ],
      },
    ],
  },
  // Game/Space/fly/flight.css .oh-flight-corner, fly/jobs/jobs.css, walk/walk.css.
  {
    id: "2027-01-clear-in-a-small-window",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "In a small window you can read your speed and the time",
        items: [
          "When you fly your own ship or a fleet, the time always stands below your speed. It used to be hidden behind it.",
          "What your ship's computer says no longer lies over the row that says what the keys do.",
        ],
      },
    ],
  },
  // Game/Space/fly/Met.jsx, fly/Flight.jsx, fly/flight.css.
  {
    id: "2027-01-read-about-them",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Read about those you just met",
        items: [
          "When you meet a new people while you fly, Read about them opens the page of that people. It used to open the page of the Liss, or the list of all of them.",
          "In a low window their picture is smaller, so the buttons below it are always in view.",
        ],
      },
    ],
  },
  // Words for the AI: ages by the day in texts, groups and Rostra (AI/gameplay.js, runtime/phoneTexts.js cardLineOf), and the scenario's rules without fixed ages or 2016.
  {
    id: "2026-12-the-ai-knows-the-year",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "The AI knows how old everybody is",
        items: [
          "People you text or write to in a group know their own age and yours, as the years go by.",
          "Somebody you know who answers you on Rostra now knows who they are to you, as they do on the phone.",
          "In a new game of Rise to Power you grow older in the rules too, and two husbands no longer keep their age of 2016.",
          "In a new game of Rise to Power the rest of the world has the technology of the current year, not of 2016.",
        ],
      },
    ],
  },
  // The search over the list of heads in the Editor (SceneMaker/js/page/tools.js findable)
  {
    id: "2026-12-editor-head-search",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Find a face by its name",
      items: [
        "Over the heads in the Editor there is now a field to search by name. Write a name or a part of it, and only those heads are left in the list.",
        "It works for women and men and in every race, on a phone too. The cross beside it brings all the heads back.",
      ],
    }],
  },
  // Game/Space/SpaceMap.jsx BARS, near/useBeside.js place.
  {
    id: "2027-01-clear-of-the-bars",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The map of space keeps clear of the bars at the bottom",
      items: [
        "The names of worlds, stars and fleets are no longer written through the bars at the bottom and the date at the top.",
        "A long card beside a ship or a world ends above the bar with Powers and Your legend. Its last lines used to lie under it, \"Take it back\" among them.",
        "What doesn't fit on the card is there when you scroll.",
      ],
    }],
  },
  // Game/Space/intoView.js, ColonyCard.jsx, YourShip.jsx, aboard/Crew.jsx, weapons/Picked.jsx.
  {
    id: "2027-01-buttons-in-view",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "The button you need is in view",
        items: [
          "Pick a district for a colony, another ship, a great work or a superweapon, and the button that builds or buys it comes into view at once.",
          "The Crew window opens on the ship you fly, and whoever you hire at a station comes aboard it, also when you have more than one ship.",
          "A colony that more people leave than come to now says how many move away each month.",
          "The Maw's card names the place where you see it on the map.",
        ],
      },
    ],
  },
  {
    id: "2026-12-what-is-sold-is-paid",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "What you sell is paid for",
        items: [
          "When a time skip marks a company of yours as sold, the price now comes into your Fortune. Before, the company went and you got nothing.",
          "The same goes for part of a company, and for shares you buy.",
          "A thing you sold, or used up to the last one, leaves your possessions. And 1,200 of something is 1,200: such a number was read as one.",
          "When you graduate, resign or are let go, your studies and your job say so. Before, some words for it were not understood, and you were still at school or at work.",
        ],
      },
    ],
  },
  // src/runtime/restorePointStore.js; docs/integration/big-saves.
  {
    id: "2027-01-undo-in-long-games",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Undo in long games",
      items: [
        "After you undo a turn, the Timeline says how many more you can really undo. If you had left the Earth for a while, it also counted turns that couldn't be reached.",
        "A long game takes far less memory once you skip time: only the last turn is kept at hand for Undo, and the others stay on your disk until you want them.",
      ],
    }],
  },
  // heads 316 to 331, tools/scene-maker-heads/blend
  {
    id: "2027-01-sixteen-more-faces",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Sixteen more faces, some of them older",
      items: [
        "Seven more women are in the Editor, from 29 to 60: Doreen, Ligaya, Naima, Nawal, Oksana, Revathi and Setsuko.",
        "Nine more men, from 28 to 56, some with softer and rounder faces: Bayu, Dawit, Eusebio, Gennaro, Harbir, Quang, Tarek, Tomasz and Winston.",
        "They talk, smile, wear every hairstyle, hat and pair of glasses, and can be mixed with all the others.",
      ],
    }],
  },
  // heads 301 to 315, tools/scene-maker-heads/blend
  {
    id: "2027-01-fifteen-new-faces",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Fifteen new faces, women and men",
      items: [
        "Seven new women are in the Editor, from 28 to 48: Aigerim, Illari, Laleh, Ragna, Saoirse, Sina and Soomin.",
        "Eight new men, from 25 to 58: Bataar, Caio, Karim, Lachlan, Leif, Minjae, Obinna and Sione. There are twice as many men's faces now.",
        "Their eyes, noses, mouths, jaws and ears can be mixed with everybody else's, and new people you meet can have their faces.",
      ],
    }],
  },
  // The first head that is no human's, and the skin as a part of the mixing (docs/integration/heads/sezhira.md).
  {
    id: "2026-12-kessari-face",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "A lizard woman in the Editor",
      items: [
        "There is a new face for women: Sezhira, one of the Kessari, with golden eyes, a crown of spikes and scales from head to foot. She talks, laughs and shuts her eyes like everybody else.",
        "Skin is new where you mix somebody's features. Give Sezhira's scales to any woman or man: face, neck, arms and body. The face underneath stays their own.",
        "Other women can wear her eyes and her nose as well, and she can wear any woman's ears, nose, mouth or jaw. Her own mouth and jaw stay hers.",
        "Above the faces you can now choose whose you want to see: Human or Kessari.",
      ],
    }],
  },
  // docs/integration/heads/ready-made-people.md: those that came after the first three.
  {
    id: "2027-01-more-ready-made-people",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "79 more people, ready to use",
      items: [
        "79 more people are ready to use in the Editor, under People, \"Made for you\". Each has a face, hair and clothes of their own, and you can change anything about them.",
      ],
    }],
  },
  // The families of the scenario's own people (scripts/scenarios/rise-to-power/families.mjs, runtime/family/relatives.js).
  {
    id: "2027-01-everybody-has-a-family",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Everybody has a family",
      items: [
        "Everybody you meet in Rise to Power has a family now: Clemency, Harriet, Imogen, Saskia, Katya, Ingrid, Livia, Delphine and Sir Julian have their mothers and fathers, brothers and sisters.",
        "Delphine and Sir Julian have two small children, and Sophie has a grown stepdaughter.",
        "Valeria has a boyfriend, and Seraphina has a girlfriend.",
        "To see them, open the family tree and pick somebody under Another family.",
        "The families are there in every new game. A game you have already begun stays as it is.",
      ],
    }],
  },
  // Game/Space/walk/rails.js.
  {
    id: "2027-01-rails-hold",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The rails of the hanging towns hold",
      items: [
        "In the hanging towns of the green Liss and the Velune, a jump no longer carries you over the rail and down into nothing, with no way back up.",
      ],
    }],
  },
  // SceneMaker/js/people/heads.js vThroat (docs/integration/heads/light-through-the-face.md).
  {
    id: "2027-01-faces-in-better-light",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Faces in better light",
      items: [
        "The blue light from the window behind people no longer shines through their heads onto the side of the nose. The shine on hair, neck and shoulders is as it was.",
      ],
    }],
  },
  {
    id: "2026-12-your-places-in-their-towns",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Your places stand in their own towns",
        items: [
          "A home, a company or a trip of yours in Moscow is now shown in Moscow. It was put in the middle of Siberia.",
          "The same goes for Washington, Vienna, Birmingham, Cologne, Bath, Delhi and other towns.",
          "A home in Cambridge in the United States is no longer taken for the one in England.",
        ],
      },
    ],
  },
  // move/ready.js alongside
  {
    id: "2026-12-lying-alongside",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Two who lie down lie side by side",
      items: [
        "In the Editor, whoever lies down where the other one lies already now lies alongside them. Before, their legs went through each other.",
      ],
    }],
  },
  {
    id: "2026-12-a-job-seen-ahead",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Flying a job, you see ahead",
      items: [
        "When you fly a job, the panel with your task keeps clear of the middle, and your speed no longer lies over the time.",
      ],
    }],
  },
  // tools/scene-maker-heads/made/make.py donor (docs/integration/heads/nose-specks.md).
  {
    id: "2027-01-five-faces-mended",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Five faces in the Editor are mended",
      items: [
        "Tiana, Latoya, Kavita, Eugenie and Makena no longer have small dark specks beside the nose. Nothing else about them has changed.",
      ],
    }],
  },
  {
    id: "2026-12-events-have-their-place",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Events in Moscow, Rome and Kyiv",
        items: [
          "An event in Moscow, Rome, Vienna, Kyiv, Washington or Birmingham now names the town on its card.",
          "The map goes there when the event is shown, and when you press the town's name.",
          "Before, the game did not find these and many other towns.",
        ],
      },
    ],
  },
  {
    id: "2026-12-an-event-in-france",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "France is where it should be",
        items: [
          "An event in France now moves the map to France. It went to a group of islands near Antarctica.",
          "A press on France on an event's card goes there too.",
          "Every other country is shown as before.",
        ],
      },
    ],
  },
  // runtime/countryDays.js runDaysSlowly, runtime/polityIdentity.js besideThePage, runtime/warLand.js landMade.
  {
    id: "2027-01-long-skips-smoothly",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Long time skips without the long stops",
      items: [
        "While a skip was worked out, the game stood still, for a whole year over two seconds at once. Now it goes on meanwhile, and the longest stop is about a quarter of a second.",
        "What happens in a skip is the same as before.",
      ],
    }],
  },
  {
    id: "2026-12-twelve-broader-faces",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Twelve more women in the Editor",
      items: [
        "Twelve more women, from 38 to 58, are in the Editor: Bettina, Carmela, Ernestine, Farah, Folasade, Henrike, Imelda, Junghee, Marguerite, Nasreen, Rosalie and Sachiko. They have broader faces.",
      ],
    }],
  },
  // tools/scene-maker-heads/made/recipes.json: woman-36-east-asian-243, 242, 244, woman-43-white-230, and five more (docs/integration/heads/nine-faces-mended.md).
  {
    id: "2026-12-three-faces-mended",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Three more faces in the Editor are mended",
      items: [
        "Veronica, Xiulan and Rukmini no longer have a small dark crack beside the nose. They are still themselves, with a slightly different nose.",
      ],
    }],
  },
  // Game/Space/walk/walk.css, fly/battle/battle.css.
  {
    id: "2027-01-keys-out-of-the-way",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "In a small window nothing lies over your buttons or your aim",
      items: [
        "When you walk about, the row that says what the keys do no longer lies over \"Your equipment\", \"Map\", \"Menus\" and \"Leave\".",
        "In a fight in space it no longer lies over your own ship and what you aim at. It stands along the bottom, or at the top right when a fleet is with you.",
        "In a large window everything is where it was.",
      ],
    }],
  },
  // Reports 247, 249: runtime/phoneLife.js paidByTheDay, paragonsLedgerTab.jsx.
  {
    id: "2027-01-gifts-and-royalties",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your Bank counts your royalties",
      items: [
        "What you make a year, and how long your money lasts, now count the royalties on what you gave the world, what a lover pays you and what your trading AIs earn. The money itself always came in.",
        "As the Paragon, an invention that isn't out yet no longer says it was given away. It says how it is to be released.",
      ],
    }],
  },
  // GameUI/window/MoreButton.jsx, hudDock.js phoneDock, stats.jsx failedSheets.
  {
    id: "2026-12-more-on-a-phone",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Playing as a country on a phone",
      items: [
        "A new button, More, on the bar of a phone: Laws, Government, You, People, Business, Plan and Science are behind it. Before, a phone had no way to them.",
        "When the AI's answer for a country's Economy page could not be used, the page waits for you to press Try again. It no longer asks the AI again each time you open it.",
      ],
    }],
  },
  // Game/Space/hideout: cave, town, yard, build, light, ways, hide, rooms.
  {
    id: "2027-01-hideout-smoothly",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The pirates' hideout opens smoothly",
      items: [
        "Going aboard the pirates' hideout made the game stand still again and again, twice for three seconds. Now it is made ready beside the picture you see, and the longest stop is a fifth of that.",
        "What stands there is the same as before.",
      ],
    }],
  },
  {
    id: "2026-12-told-in-full",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The end of a front, told in full",
      items: [
        "When a front ends, its report says from whom each town was taken, and which towns each side lost.",
        "On You, long names of jobs, studies, powers and injuries are shown in full.",
      ],
    }],
  },
  // Game/Space/open/height.js, open/tiles.js, open/glacier.js.
  {
    id: "2027-01-ice-from-high",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Ice planets keep their craters as you fly down",
      items: [
        "Coming down to an ice planet, you see the same craters close by that you saw from space, and its snow stays as white. They used to vanish at about 14 km.",
        "No more thin dotted lines across lakes when you look down on them from high up.",
      ],
    }],
  },
  // docs/integration/humanoids/PROGRESS.md
  {
    id: "2027-01-nineteen-bold-faces",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Many more people in the Editor",
      items: [
        "Nineteen more women, from 33 to 57, are in the Editor: Aoife, Edith, Esther, Giselle, Hoshiko, Hyunjoo, Layla, Ludmila, Monique, Octavia, Padma, Philomena, Ratna, Roxana, Sarita, Suling, Ursula, Wanjiru and Yolanda. They have bolder features: strong noses, long or square jaws, high cheekbones.",
      ],
    }],
  },
  // SceneMaker/js/page/page.js, move/starts.js, stage/stage.js.
  {
    id: "2027-01-scenes-smoothly",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Make a scene without the stops",
      items: [
        "In Make a scene, the page no longer stands still for a second or more while the scenes to begin with are drawn for you.",
        "When you begin one, such as Kiss or Asleep, the page goes on while the two are dressed, laid down and covered.",
        "Rooms and people look as they did.",
      ],
    }],
  },
  {
    id: "2026-12-the-date-in-the-menu",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "The date in the menu",
        items: [
          "The game menu and Settings say the date of your game again, beside who you play. It was blank.",
          "The list of countries to live in no longer offers JAX, who is no country.",
          "Nothing in your game changes with this: only what these pages show.",
        ],
      },
    ],
  },
  // Game/Map/restedSteps.js, GameUI/warRoomRail.jsx, afterAction.jsx, useEscape.js, chat.jsx, stats.jsx.
  {
    id: "2026-12-a-country-game-mended",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Playing as a country, mended",
      items: [
        "The war room opens on a slow computer too. It could stay empty there. The keys for your troops show their whole words.",
        "When a front ends in the middle of a long time skip, its report now opens by itself.",
        "Escape closes Diplomacy, Actions, Laws, Government, the notifications and the country's page.",
        "On a phone, a conversation shows what it is about, and no round button lies over a country's card.",
        "Plainer words on the country's page, \"Regions held\" in the ranking, and a flag for Macedonia.",
      ],
    }],
  },
  // Game/Space/SpaceMap.jsx far, near/useBeside.js looks, zoom/shipsOn.js plan.
  {
    id: "2027-01-the-end-of-the-way",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The map of space shows where your ships arrive",
      items: [
        "Send a ship to a star far off, and the map goes after it once it is there. It used to stay at the star the ship had left.",
        "\"See the way there\" on the card of a world shows the road, and the card stays beside it with the way back. It used to vanish.",
        "\"More\" on the card of a ship that is far from what the map shows opens the card. It used to vanish as well.",
        "Beside Jupiter and other giants no golden ring with a date hangs in space any more.",
      ],
    }],
  },
  // tools/scene-maker-heads/made/recipes.json: woman-36-east-asian-243, 242, 244, woman-43-white-230.
  {
    id: "2027-01-four-faces-mended",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Four faces in the Editor are mended",
      items: [
        "Minji, Dewi and Lihua no longer have a small dark crack beside the nose, and Irena no longer has two dents in her neck. They are still themselves, with a slightly different nose, and Irena a slightly different jaw.",
      ],
    }],
  },
  // The ship is shown once the ground under it stands.
  {
    id: "2026-12-ship-on-its-ground",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your ship stands on the ground",
      items: [
        "When you step into your ship where it stands on another world, the ground is all there before you see it. Your ship and the stones around it no longer hang in the air for the first seconds, and the hills are there at once.",
        "Getting your ship ready can take a few seconds longer for that.",
      ],
    }],
  },
  // docs/integration/worlds/clothes.md, fifth part
  {
    id: "2027-01-hoods-zips-coats",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Hoods, zips and long coats",
      items: [
        "A hoodie's hood is smaller and looks like cloth: it has an opening, folds and a hem.",
        "The bomber jacket closes with a straight zip, with teeth and a pull.",
        "Long coats close beside their buttons. They stay shut when somebody stands or walks, and lie over the lap when they sit.",
        "A top goes neatly into the denim skirt, and a shirt's collar stays inside a blazer.",
        "A hoodie under the open denim jacket has a clean edge, and its hem is level all round.",
      ],
    }],
  },
  // Game/Space/land/scene.js stand, send/whereTo.js, age/him.js moved, near/near.css.
  {
    id: "2027-01-where-your-ship-stands",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your ship stands where you left it",
      items: [
        "Some worlds got land of a new shape. Where a sea now lies where you had parked your ship, it hung tilted over the water. Now it stands on the nearest dry ground.",
        "The list of your ships said that your ship was on the ground when it was still flying round a world. It says so only when it has landed.",
        "After you teleported home from a journey, your last order said that you stay on the Earth. Now it says that you are home.",
        "In a small window the list of your ships and the way back to your ship no longer lie over the card of your ship.",
      ],
    }],
  },
  // The whole way down: Game/Space/open/glacier.js, fly/planet.js, land/scene.js, walk/air.js.
  {
    id: "2027-01-the-whole-way-down",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Smoother on the way down to a planet",
      items: [
        "Flying down to an ice planet, the ground changes colour slowly. It used to jump from white to grey in one go at about 14 km.",
        "The last blue of the sky fades as you come down to a planet with hardly any air, and no longer goes out like a lamp.",
        "Snow in low sun is no longer bright blue.",
        "From high up, craters full of lava no longer show as single orange diamonds.",
        "Diving into the air of a planet before its ground is ready no longer stops your flight with an error.",
      ],
    }],
  },
  {
    id: "2026-12-taps-and-presidents",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Taps on the map, and presidents",
      items: [
        "Markers and Look back on the map answer a tap on a phone. Before, only their edges did.",
        "In Brazil and Kenya, whoever wins the vote for president becomes President. Before, it said \"Head of state\".",
      ],
    }],
  },
  // Reports 227, 228, 230: runtime/character.js yearlyMoney by the day, character.jsx SPANS.
  {
    id: "2027-01-dates-that-count",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your money and your dates add up",
      items: [
        "Your Bank and what you make a year no longer count a job you haven't started yet. Its pay and tax come in from its first day.",
        "The same goes for regular money, such as a rent or an allowance: it counts from its first day to its last.",
        "When studies, regular money or an injury end before they begin, the form tells you while you fill it in.",
      ],
    }],
  },
  // Game/Space/walk/air.js GLINT, open/scene.js.
  {
    id: "2027-01-sun-on-the-sea",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The sun lies softly on the sea",
      items: [
        "Seen from a few kilometres up, the light of the sun on the water was a cloud of hard white specks, like torn paper. Now it is one soft path with a fine glitter in it. Low down it still glitters on the waves.",
        "The sea no longer changes its colour along a straight line far below you.",
      ],
    }],
  },
  {
    id: "2026-12-nineteen-more-faces",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Nineteen more women in the Editor",
      items: [
        "Nineteen more women, from 31 to 57, are in the Editor: Abeni, Agnes, Alejandra, Chiyo, Constance, Dina, Eunji, Guadalupe, Isla, Judith, Lailani, Milena, Nahla, Raffaella, Rukmini, Saskia, Simisola, Temwa and Valentina.",
      ],
    }],
  },
  {
    id: "2026-12-small-slips-on-the-pages",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Small slips on the pages",
        items: [
          "The Architect's lists of women no longer offer the machine that runs your affairs, such as JAX, for the Roster, an arrangement or a training.",
          "Taiwan's page no longer shows a note that was meant for the game itself where its next election stands.",
          "Where nobody knows the day of the next election, the page leaves the line out, as it does for every other country.",
        ],
      },
    ],
  },
  // Game/Space/stations/aboard.js, aboard/scene.js.
  {
    id: "2027-01-aboard-smoothly",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Going aboard without the stops",
      items: [
        "When you go aboard a station, the picture no longer stands still while its harbour is made ready for you.",
        "The lift to the street and back goes without those stops too, and so does walking aboard your own ship.",
        "Stations and ships look as they did.",
      ],
    }],
  },
  {
    id: "2026-12-the-office-a-vote-is-for",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "You win the office you stand for",
        items: [
          "When you stand for President in a country led by a Chancellor or a Prime Minister, you now become its President. Before, Austria's election made you \"Chancellor\" while the old one stayed.",
          "Somebody else's President no longer changes the government there.",
          "Where a vote is only for parliament, as in Russia in September 2016, it says \"General election\". Before, it said \"President\", and winning it made you nothing.",
        ],
      },
    ],
  },
  // Game/Space/spaceMap.css, on a phone.
  {
    id: "2027-01-space-on-a-phone",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Space fits on a phone",
      items: [
        "The card with what you can do no longer hangs off the side of the screen: it lies along the bottom, as wide as the screen, and you can read and press all of it.",
        "Fold away works on a phone too, and leaves one line to open it again.",
        "The space tree and the list of countries were a thin strip at the edge. Now they have the room over the card, or most of the screen once the card is folded away.",
        "The path at the top and the scale from Galaxy to Ground no longer lie under other buttons.",
      ],
    }],
  },
  // docs/integration/humanoids/PROGRESS.md
  {
    id: "2027-01-thirty-six-faces",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Many more people in the Editor",
      items: [
        "Thirty-four women and two men, from 29 to 56, are new in the Editor: Aaliyah, Achara, Adwoa, Anneliese, Annika, Brenna, Clarissa, Claudia, Dominic, Haruka, Henrietta, Hyejin, Ivana, Kanya, Lakshmi, Latoya, Marisela, Meiling, Mireille, Morag, Ngozi, Nisha, Oluchi, Parisa, Patience, Patrice, Rosario, Rosemary, Samira, Sylvie, Tamar, Theodora, Veronica, Vikram, Xiulan and Yoshiko. Their features can be mixed with those of the others.",
      ],
    }],
  },
  {
    id: "2026-12-map-on-narrow-phones",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "The map on a narrow phone",
        items: [
          "\"Look back\" is no longer half hidden under the button that shows where you are.",
          "Places, Markers and Look back stand clear of the buttons beside them on every phone.",
          "The search button no longer lies on top of the Timeline when you have it open.",
        ],
      },
    ],
  },
  // Reports 202, 204, 209: runtime/companyNames.js withIdentityFollowed, runtime/advisorThreads.js withIdentityNames, space/age/weapons.js.
  {
    id: "2027-01-identity-new-name",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "An identity keeps what is his under a new name",
      items: [
        "Rename one of your identities, and his things, his companies, his streets and what he has posted go along. They used to stay with the old name.",
        "A new identity by an old name starts with nothing of the other man's.",
        "His chat goes by the name he has now.",
        "When you destroy a world in Dev mode, the line at the foot of its card says so. It said only that your weapon had moved.",
      ],
    }],
  },
  // Game/Space/open/scene.js SHORE, tiles.js shoreAt.
  {
    id: "2027-01-natural-shores",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Lakes and coasts have natural shores from the air",
      items: [
        "On the way down to a planet its lakes and seas had straight edges and sharp corners. Now their shores are uneven, with shallows and sandy banks.",
        "It is so on every world with such water, also while the finer ground is still on its way. On foot nothing changes.",
      ],
    }],
  },
  // SceneMaker/js/small/index.js.
  {
    id: "2027-01-scenes-stay-light",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Scenes no longer make the game heavier",
      items: [
        "Opening a scene with its small moving picture could leave the two people in it in memory for good, about 200 MB each time. The game grew heavier with every scene.",
        "Now they are let go of when the scene closes, and everything looks as it did.",
      ],
    }],
  },
  {
    id: "2026-12-a-law-book-for-each-country",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Each country has its own law book",
        items: [
          "On Power, under Votes and laws, every country you live in or lead shows its own laws. Before, they all showed the laws of the first country you lead, and said that you lead there.",
          "A law you proclaim is made in the country whose page you have open. With two countries of yours, it always went to the first.",
          "A law you're halfway through writing doesn't come along when you look at another country.",
        ],
      },
    ],
  },
  {
    id: "2026-12-what-you-are-worth",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "What you are worth",
        items: [
          "What you are worth, on You, shows its lines in full. \"Your companies' accounts\", \"Businesses (your share)\" and long lines of money were cut off with dots.",
        ],
      },
    ],
  },
  {
    id: "2026-12-starting-and-editing-a-game",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Starting and editing a game",
        items: [
          "Going back from the difficulty while you start a new game keeps your name, colour and everything you wrote about who you are. Before, it was all gone.",
          "When you edit a saved game, the button says \"Saved ✓\" once everything is saved, and its words can be read on every colour.",
          "Escape closes the game editor, and asks first when something isn't saved.",
        ],
      },
    ],
  },
  // window/ReadFirst.jsx, power/PowerScreen.jsx, power/AreaPart.jsx, character.jsx, YourWeek.jsx.
  {
    id: "2027-01-way-to-the-events",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "One press to the events you haven't read",
      items: [
        "Power, an area on the map and your politics wait until you have read the latest events. They now have a button that opens them.",
        "In the money of your week, small sums that came in stand under In and small sums that went out under Out. They were one line under Out.",
      ],
    }],
  },
  // Report 196: Game/Space/fly/pace.js inSteps.
  {
    id: "2027-01-walk-by-the-clock",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "You walk at your own pace on a slow computer too",
      items: [
        "In cities, in colonies, on stations, on other worlds and aboard your ship you now walk as fast on a slow computer as on a quick one.",
        "It used to be slower the fewer pictures a second your computer drew. On the slowest you hardly moved at all.",
        "The people of a city or a colony, and any fight you are in, keep the same pace.",
        "On a quick computer nothing changes.",
      ],
    }],
  },
  // UpdateNotice.jsx, UpdateHistory.jsx, ventures.jsx's forecast, character.jsx's studies.
  {
    id: "2027-01-news-in-the-games-look",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "What's new, easier to read",
      items: [
        "This window and the history of updates behind the logo are in the game's own letters and gold, and bigger.",
        "A company's page says how many people it gains or loses next month as it is now, beside what the last count brought.",
        "Under Work, a degree you have finished says so once.",
      ],
    }],
  },
  {
    id: "2027-01-more-new-faces",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "54 more women in the Editor",
      items: [
        "Eighteen more women, from 28 to 52, are in the Editor: Akiko, Beatrice, Bianca, Dagny, Elodie, Fiona, Frances, Irena, Johanna, Katrin, Keiko, Liesel, Linh, Maeve, Margaret, Solveig, Sujin and Tamsin. Many of them are past 35.",
        "Twenty more women, from 28 to 55, are in the Editor: Anjali, Beatriz, Delia, Dewi, Esperanza, Eugenie, Golnaz, Ifeoma, Inaya, Josephine, Lihua, Makena, Michiko, Minji, Paola, Rania, Tiana, Yara, Yuna and Zahra.",
        "Sixteen more women, from 34 to 53, are in the Editor: Bernadette, Bernice, Bridget, Claudine, Consuelo, Fatima, Fumiko, Graciela, Gwendolyn, Hedda, Lorna, Marjorie, Maryam, Nomvula, Renelle and Siti. They have fuller, rounder faces.",
        "People you know already keep the face they have. Whoever comes into your game from now on may have one of the new ones.",
      ],
    }],
  },
  // The legs of the wild animals: src/Game/Space/life/wild/gait.js.
  {
    id: "2027-01-animals-longer-steps",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Animals with a better walk",
      items: [
        "The Hoarwolf runs with long steps that grow with its speed, instead of many tiny ones.",
        "The knees of animals bend smoothly and no longer snap over in the middle of a step.",
        "Animals lift their feet and set them down softly.",
      ],
    }],
  },
  // Ordinary planets played through: Game/Space/walk/air.js, land/lie.js, walk/strewn.js.
  {
    id: "2027-01-planets-played-through",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The planets of other suns look right from the sky and on foot",
      items: [
        "Each planet's sky has the colour of its land: warm over red canyons, blue over slate. Before, most of them were the same grey.",
        "From high up you can see the ground of dark planets, which used to be lost in haze.",
        "Snow under a red sun is white, no longer the colour of sand.",
        "A planet you have given air has a sky by day. Some kept a black one.",
        "Wherever you land the rocks lie differently. They used to lie in the same spots on every planet.",
        "Your feet no longer sink into the ground in narrow gullies, and no stones hang over the edge of a cliff.",
        "Where a planet has no air, the sky stays black and full of stars when you lift off. It turned grey-blue.",
      ],
    }],
  },
  // phoneLife.js businessesOf, ventures.jsx, ventureNext.jsx, projects.jsx, window.css and people.css.
  {
    id: "2027-01-clearer-pages",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Clearer pages for your companies",
      items: [
        "A company about to outgrow its people says so before it stops growing, and how many staff would keep it going.",
        "Its page no longer says people are leaving while it grows. The bars of its last months say what they count.",
        "A new project is asked for in plain words, with who may know of it above the buttons.",
        "Dates and names on the pages of people and politicians keep to one line where there is room.",
      ],
    }],
  },
  // runtime/wars.js, runtime/warsTold.js, Game/Space/near/nearSaid.js, Game/Space/weapons/AtWork.jsx.
  {
    id: "2027-01-fleets-attack-again",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "More about your fleets at war",
      items: [
        "A fleet that was too weak to take ground attacks again once you send more ships or tell it again to fight. It used to stay where it was for good.",
        "The Wars page says which countries came in on the other side, and when the Hush keeps an army still.",
        "A world that has left you says that its people rule themselves, and how many they are. It said that nobody lived there.",
        "The card of the Falling Legion says whom it fights against. It named the enemy as the side it fought for.",
        "When you wake somewhere else after a battle in your own ship, the picture stays dark until you are there.",
        "The card of a fleet shows all eight of its colours, and your own army no longer stands among the countries you can send it to.",
      ],
    }],
  },
  // yourStats.js RISES, plan/WeekPage.jsx, time.jsx, libraryBar.jsx's difficulty tiles, gameLoadingScreen.jsx.
  {
    id: "2027-01-the-first-day",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "A better first day",
      items: [
        "A part of you that is still at nothing says what it gives as it rises, not that everything is 0% better.",
        "After a short skip the Events stay at the top, so the heading of your week is no longer pushed out of sight.",
        "Copy my last week is there once you have a week to copy. The difficulties show how hard they are in bars.",
      ],
    }],
  },
  // The underside of the chin is no longer faded out with the neck
  {
    id: "2027-01-no-hole-under-the-chin",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "No hole under the chin",
      items: [
        "Seen from below, small women had a hole under the chin, and Sophie had one at any height: the wall or her hair showed through. The skin is whole there now.",
      ],
    }],
  },
  // mainMenuV2.css, libraryBar.jsx, FactionCreator.jsx, settings.jsx's face.
  {
    id: "2027-01-main-menu-in-line",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "A tidier main menu",
      items: [
        "The main menu, its Settings and the start of a new game are written in the same letters as the game itself.",
        "The window for a new life is as big as its form, and Create & play looks like a button.",
        "On a phone the date, the round and the events of your game stand level. The buttons of a recent scenario fit on one line.",
      ],
    }],
  },
  // three finished heads
  {
    id: "2027-01-ylva-signe-linnea",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Ylva, Signe and Linnea look better",
      items: [
        "Ylva: the skin of her head is even all over, her jaw is a touch broader, her red eye shadow shows, and her eyebrows run out to a point.",
        "Signe: the fold of skin in front of her right ear is gone, and the skin round both ears is smoother.",
        "Linnea: the small orange dots on her head and neck are gone.",
        "People you have already made with one of these faces are mended too.",
      ],
    }],
  },
  // Game/Space/open/shell.js ontoEdge, walk/strewn.js, runtime/space/age/homeLandings.js.
  {
    id: "2027-01-home-worlds-refined",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The peoples' home worlds look better from close by",
      items: [
        "On the world of the stepped hills you no longer land on a small round island in the middle of the sea: every landing place lies among the fields, on real land.",
        "Every landing place on every world has stones, bushes and trees of its own, no longer the same ones in the same spots.",
        "The great shell of the Ouranth has straight, sharp girders and deep pits, near by and far off, where the edges looked like saw teeth.",
        "The evening sky over the Velune's meadows is clean: no more row of bright points, and no heaps of brown sand among the flowers.",
      ],
    }],
  },
  // SceneMaker/js/people/ (layers.js placesOn and movedOut, materials.js upper, people.js #outside).
  {
    id: "2027-01-hoods-over-coats",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Hoods lie over coats",
        items: [
          "A hoodie's hood lies whole on the back of a coat or a jacket. Its edge used to be torn there.",
          "A blouse's wide collar no longer comes through the shoulders of a blazer or a long coat.",
          "A shirt sleeve looks whole where the arm hangs close beside a waistcoat.",
          "The bomber jacket is made of a dull, close weave. It used to shine like plastic.",
        ],
      },
    ],
  },
  // useEscape.js, phone.jsx, time.jsx, politicalMap.css's look-back strip.
  {
    id: "2027-01-one-escape",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Escape, one thing at a time",
      items: [
        "Escape closes the phone and the Timeline too.",
        "On a low screen the phone and the Timeline no longer cover Settings and Exit game, and Look back stands beside the phone.",
      ],
    }],
  },
  {
    id: "2026-12-windows-over-the-map",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Windows, money and dates in order",
        items: [
          "Escape on a window closes only that window. The map under it keeps the country you had open and the colouring you picked.",
          "Your money is listed newest day first, in the bank on your phone, under Money and on You.",
          "Routines and the record of changes say their dates in words, such as 7 Feb 2016.",
          "The number of people who work for your companies is easier to read once it's in the thousands.",
        ],
      },
    ],
  },
  // menu/OwnBar.jsx, menu/ownPages.js, chat.jsx's bar.
  {
    id: "2027-01-bars-on-a-phone",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The bars on a phone",
      items: [
        "The buttons along the bottom stand in the same order as on a computer: You, People, Actions, Power, Science, Business.",
        "Open You or People and a second row stands over them: Powers, Your legend, The Mirrors, Your three lives and Love life. It slides sideways.",
        "Love life holds Home and family, Memories, Lust, The bedroom and Make a scene. The lists of You and People are shorter for it.",
      ],
    }],
  },
  // earth.css, bedroom.jsx Stages, phoneApps.jsx MapsApp, YourWeek.jsx moneyLines, character.jsx's money book.
  {
    id: "2027-01-windows-on-a-phone",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The windows on a phone",
      items: [
        "Science: the research on Earth has room for its words again. Slide it sideways to see the later steps.",
        "Maps on your phone shows you in Space when you are on another world or on your way to one. It looked for you on the Earth.",
        "What a time skip brought and cost: money that came in stands under In, and what went out under Out.",
        "Money in and out is in the order of the days, newest first, in Business and in the Bank.",
        "The names of the stages in The bedroom are no longer cut off.",
      ],
    }],
  },
  // Game/Space/open/ordinary.js HOMES, fly/oddWorld.js GREEN.
  {
    id: "2027-01-liss-shores",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The home of the Liss is green and blue on the ground too",
      items: [
        "From space the home of the Liss is a turquoise sea with green islands, but you used to land on a bare brown plain. Now you land among grass and woods, with a bay in sight.",
        "Warm shallow water runs into the land in bays with pale beaches, and rocks stand in it.",
        "On the way down the islands stay green, with sand between.",
      ],
    }],
  },
  // A row of spikes on the head follows the skull
  {
    id: "2027-01-spikes-over-the-head",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Spikes along the head",
      items: [
        "A row of spikes on the crown, the forehead or the temples now stands along the head, back over the skull like a crest. Before, most of the spikes were hidden inside the head.",
      ],
    }],
  },
  {
    id: "2026-12-weekly-training-counts",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Weekly training counts",
        items: [
          "\"Do this every week\" now counts: a gym session, a study session or training a power that you make weekly builds you each time, as it did when you planned it once.",
          "\"Whole world\" on the map keeps the colouring you picked, such as Economy or Wars.",
          "A business that is one of your ventures too is offered only once when you plan a day.",
          "Skipping a long time with many businesses takes less time.",
        ],
      },
    ],
  },
  // SceneMaker/js/page/page.js begin_ (only), people.js setLook step by step, laying.js nape.
  {
    id: "2027-01-editor-opens-smoothly",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The Editor opens more smoothly",
      items: [
        "When you open the Editor to change how somebody looks, the picture no longer stands still for a second or two.",
        "Whoever you change is given their head, clothes and hair one after the other before you see them.",
        "Hands find where to rest on somebody more quickly while you move people in a scene.",
        "Everybody looks as they did.",
      ],
    }],
  },
  // The space ports of the Earth, gone over once more (docs/integration/worlds/earth-ports.md).
  {
    id: "2027-01-space-ports-finished",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "The Earth's space ports, finished off",
        items: [
          "The space ports get ready much sooner on Windows.",
          "Andøya lies in snow between its mountains, Baikonur in sandy steppe, and the rainforest stands all round Kourou from the moment you arrive.",
          "The sea beside the ports is blue out to the horizon, no longer pale like fog.",
          "The great hall has gates, doors and windows at both its ends. The tower has a door, and a ladder up its back.",
          "Every parked car has a number plate of its own.",
          "A thick wood no longer ends on one side of you, on any world.",
        ],
      },
    ],
  },
  // stage.js under: the soft dark under people.
  {
    id: "2027-01-soft-dark-on-rugs",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "People stand and lie on the rug",
      items: [
        "In the Editor, the soft dark where somebody touches the floor now lies on the rug too. Before, it was hidden under the rug, or came and went as you moved the view.",
        "When a foot or a leg is taken off, no dark patch stays on the floor in its place.",
      ],
    }],
  },
  // timelineLook.css; gameDates.js formatRealDay.
  {
    id: "2027-01-the-timeline",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The Timeline is easier to read",
      items: [
        "In a game played as one person, every skip is one line along a thread of days: how long it is on the left, the day it lands on at the right.",
        "The map no longer shows through it, and your own length and its unit are no longer cut off.",
        "On a phone the search button no longer lies over the dates.",
        "Dates in the menus, in Settings and in the map editor are written day first, like everywhere else in the game.",
      ],
    }],
  },
  // What is said when the AI can't answer: no credit left and server errors (AI/providerErrors.js refusalSaid, AI/fallbackRunner.js noCredit), and why where it was silent.
  {
    id: "2026-12-when-the-ai-cant-answer",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Told plainly when the AI can't answer",
        items: [
          "When there is no credit left on your AI key, the game now says so and tells you to add some. It no longer names an hour to wait for.",
          "Once you have added credit you can play on at once. Before, time skips could stay shut for up to an hour.",
          "When the AI's own server breaks down, you are told that it isn't your game or your key.",
          "A gift, an offer by text, ideas for your Actions, a talk with several countries and the posts of a time skip now say why no answer came.",
          "What you write to a group chat stays in the box until somebody answers.",
        ],
      },
    ],
  },
  // Game/Space/walk/scene.js, skySkins.js.
  {
    id: "2027-01-space-all-evening",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Quicker arrivals in space",
      items: [
        "Flying from world to world needs less of your graphics card. What a landing had put there used to stay for a while after you left. Now it is given back at once.",
        "The game no longer stands still for a moment as you arrive at the Moon, at the moons of the giant planets, and at some worlds of other stars.",
        "Everything looks as it did.",
      ],
    }],
  },
  // runtime/space/age/fleets.js, runtime/warsTold.js, Game/Space/weapons/Picked.jsx.
  {
    id: "2026-12-wars-from-above",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your fleets at war",
      items: [
        "Settlers stay aboard when you put two fleets together or split one. They were lost before.",
        "Pick the Falling Legion, the Storm Crown or the Hush on the map, and send it into a war straight from its card.",
        "The Wars page says which of your fleets fight for your army, and how many soldiers they are worth.",
        "Once a war is over, your fleet says so. It went on fighting a country that was already yours.",
        "The card of a fleet shows all its words and numbers, with the Events open too.",
        "Close the card of a superweapon and it stays where it is. The next world you pressed used to send it there.",
        "Skipping time takes less long when you have many colonies and stations.",
      ],
    }],
  },
  // SceneMaker/js/people/ (layers.js, materials.js, people.js).
  {
    id: "2027-01-sleeves-keep-their-cuffs",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Sleeves keep their cuffs",
        items: [
          "Long sleeves are whole down to the cuff when somebody also wears a skirt with a high waistband. Their ends used to be cut off.",
          "Long coats hang straight down in front, with a clean edge from the last button to the hem.",
          "A hand beside the pleated denim skirt shows whole, and the hem behind it stays in shape.",
          "A top under the open denim jacket no longer has torn holes at its sides.",
          "Glasses rest on the ears of every face. On a few with a wide head the arms hung in the air above one ear.",
      ],
      },
    ],
  },
  // Reports 154, 155, 156, 158, 160, 161: people, the family tree, plans and Rostra.
  {
    id: "2027-01-people-by-name",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "People keep their plans, their family and their page",
      items: [
        "Rename a friend, and what you planned with them goes along under the new name. Nobody else gets their appointment.",
        "Open their page on the family tree opens their page.",
        "A friend who has your own name keeps their family tree.",
        "Your parents who have passed away no longer stand among those who work for you.",
        "Rostra says 1 Post and 1 Follower, and an alert that only counts new followers no longer looks like a button.",
      ],
    }],
  },
  // Game/Space/walk/dusk/look.js duskTo.
  {
    id: "2027-01-no-flashing-dots",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "No more flashing dots among the Velune",
      items: [
        "In the town of the Velune, small black dots with a white glow no longer flash up on houses, floors and lanterns when you look away from the sun.",
      ],
    }],
  },
  // atWork.js fold, age/port.js holderOf, age/aloft.js boughtBy, age/skies.js.
  {
    id: "2027-01-quicker-skips",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Long skips are quicker",
      items: [
        "In a big game with a realm in space, a skip of a year takes about half the time it did.",
        "The game stands still for shorter moments while the days go by.",
        "What happens in a skip is exactly the same as before.",
      ],
    }],
  },
  // server/libraryStore.js seedGameJsonFilesFromGame; Game/GameUI/libraryBar.jsx, mainMenuV2.css.
  {
    id: "2027-01-whole-copies",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "A copy is the whole game",
      items: [
        "Clone a game and the copy keeps the turns you can undo, and everything your spies have found. It used to begin without them.",
        "In the list of your games, small text is bigger, and dates and buttons no longer break in the middle of a word.",
      ],
    }],
  },
  // Space/walk/Walk.jsx: the town built between the pictures, and in the graphics card before the first one.
  {
    id: "2027-01-walking-in-smoothly",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Walking into a colony without the stops",
      items: [
        "When you press Walk here, the picture no longer stands still for seconds while the town is built round you.",
        "Its houses, streets and people are made ready in small steps before you take the first one.",
        "The town itself looks as it did.",
      ],
    }],
  },
  // Game/Space/walk/breath.js.
  {
    id: "2027-01-cities-in-steps",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "No more hanging on the way into a city",
      items: [
        "The alien cities are built in small steps now, so the game no longer hangs for seconds at a time on your way into one. The Naiun's and the Ouranth's are also built faster.",
      ],
    }],
  },
  // The Rules & AI page: reports 124, 127, 128, 129; and the words of the Naiun's world, 140.
  {
    id: "2027-01-rules-page-mends",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your own numbers on the Rules & AI page stay",
      items: [
        "A number a rule can't have no longer throws away the one you had set: the page tells you which numbers will do, and yours stays until you keep another.",
        "Find a rule also finds the words with the number in them, just as you read them on the page.",
        "Exit focus mode stays in sight when you go to Built into the game, and Escape works there too.",
        "Settings no longer says there is no local server when your computer only won't list its network addresses.",
        "The card of the Naiun's home world no longer says it has no shore: there are a few islands in its sea.",
      ],
    }],
  },
  // A skip's answer read in its shape (AI/jumpAnswerPipeline.js), its record lines (runtime/recordLine.js plainLine), days in words (runtime/storyDate.js dateWritten).
  {
    id: "2026-12-nothing-lost",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Nothing lost on the way",
      items: [
        "When a time skip's answer had one small slip in how it was written, the game threw that part away. A new Prime Minister, who was there with you, or that something was private could be lost. It is read now.",
        "A text that somebody sends you during a time skip no longer goes missing because the AI set it off with a dot, a number or bold.",
        "An event or a post dated in words, like 20 July, stays on its day. Before, it was moved to the last day of the skip, and the events after it too.",
        "Rostra's posts after a time skip come sooner when one of them has a mistake in it. All of them used to be written again.",
        "What the Advisor writes down for you is filed also when it writes the line a little differently. A purchase could vanish that way.",
        "A new job keeps both what you do and who you work for.",
      ],
    }],
  },
  // Game/Space/life/wild/.
  {
    id: "2027-01-animals-stand-firm",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Animals that stand on the ground",
      items: [
        "Animals walk without sliding. A foot stays where it is set down until it takes its next step, on hills and stones too.",
        "In the sun every animal throws a shadow in its own shape.",
        "Herds no longer stand inside each other, and animals walk round stones and trees.",
        "Snow and sand drifts no longer swallow their feet.",
        "The game no longer stops for a moment when a kind of animal first comes into sight, and none springs up out of nothing.",
        "The Rimehorn has the creased hide of a real rhinoceros.",
      ],
    }],
  },
  // SceneMaker/js/people/ (layers.js, wear.js, materials.js, people.js).
  {
    id: "2026-12-coats-close-in-front",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Coats close, and belts fit",
        items: [
          "Long coats close in front, one side over the other, and part when somebody walks. They used to stand open between the legs.",
          "Leather jackets look like worn leather, not like plastic.",
          "A belt on a dress lies on the waist.",
          "Beside the pleated denim skirt the hands no longer vanish into the cloth.",
          "Leggings are whole down to the boot, and the bra has no gap under its edge.",
        ],
      },
    ],
  },
  // docs/integration/humanoids/PROGRESS.md
  {
    id: "2026-12-many-new-faces",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Many new people in the Editor",
      items: [
        "Twelve new women, from 27 to 44, are in the Editor: Amina, Carmen, Chioma, Kavita, Keisha, Lerato, Nadia, Priya, Shirin, Ximena, Yvette and Zuri. Their features can be mixed with those of the other women, and new people you meet can have their faces.",
      ],
    }],
  },
  {
    id: "2026-12-small-slips-in-space",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Small slips in space",
        items: [
          "The Earth's page lists all your satellites now. It showed the eight newest launches and never said that there were more.",
          "A new governor is no longer thanked for what the one before them did.",
          "When a weapon would sweep away several bases, the question names them in a proper sentence.",
        ],
      },
    ],
  },
  {
    id: "2026-12-ship-left-behind",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Your ship stays where you left it",
        items: [
          "When you set off for another world and your own ship stands somewhere else, you read that before you go: where it is, and that it doesn't come with you.",
        ],
      },
    ],
  },
  // Game/PoliticalMap/politicalMap.css, places/places.css, Game/Net/country.css; the game's dates (runtime/gameDates.js).
  {
    id: "2026-12-maps-on-a-phone",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The maps on a phone",
      items: [
        "On a phone, Places, Markers and Look back stand side by side, and no longer under the buttons of the other maps.",
        "The Net on a phone has the buttons of the other maps above its card, so you can go back to them.",
        "The line about space is three lines at most on a phone. A tap shows the rest of it, and the next one takes you there.",
        "Dates are written one way everywhere, as 12 March 2070.",
      ],
    }],
  },
  // runtime/enterprise.js held, GameUI/companyDesk.jsx MarketSearch, GameUI/phoneMessages.jsx.
  {
    id: "2026-12-taken-over-counted-once",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "What you are worth, counted right",
      items: [
        "A listed company you take over counts once in what you are worth. It was counted as your company and as shares besides.",
        "On the market, Buy, Sell and Take a stake can be pressed once you have filled in how much.",
        "On your phone, somebody you are dating reads \"you're dating\", and a gift without a note is named once.",
      ],
    }],
  },
  // Edit how they look: Save without a change; the top row at tablet width.
  {
    id: "2027-01-save-how-they-look",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Save keeps how they look",
      items: [
        "Open somebody from your game with Edit how they look and press Save: they are kept as they stand there, and their picture shows in your game, even if you changed nothing. Before, it said everybody was saved and kept nothing.",
        "Press Save while they are still being dressed, and the picture waits for them. Before, it could be a picture of an empty room.",
        "On a tablet the buttons Front, Back and Faces are no longer cut off at the edge.",
      ],
    }],
  },
  // runtime/space/age/races.js and greatCities.js.
  {
    id: "2027-01-three-more-to-meet",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Three more people to meet",
      items: [
        "Talvenne builds the boats of the Liss. You find her beside a pool in the first street of the Celestial Ring.",
        "Orsithe builds with coral. She stands beside the road into the city of the Naiun, on the floor of their sea.",
        "Sorvane is a healer of the violet Liss. She stands beside a warm stone in the first street of the Bazaar.",
        "Stop beside any of them and press E, and she talks to you. Each has something else to say when you ask again.",
        "The hair of Ysrene in the Bazaar no longer shows black and white specks when you stand close to her.",
      ],
    }],
  },
  // Skin pattern Veins: the thin lines from afar.
  {
    id: "2027-01-fine-veins",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Skin patterns: whole veins and round spots",
      items: [
        "The thin lines of the skin pattern Veins are whole lines from near and from afar. Before, they broke up into rows of dots, most of all when they glowed.",
        "The spots of the skin pattern Spots are round. Where a small one lay beside a big one, the big one was cut off straight.",
      ],
    }],
  },
  // Stubble and beard: the edge over the lip.
  {
    id: "2027-01-moustache",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Moustaches with a natural shape",
      items: [
        "Stubble and beards no longer end over the lip in a brown box with straight sides.",
        "The moustache now falls away to both corners of the mouth and runs into the beard, on every man.",
      ],
    }],
  },
  // Game/Space/walk/kept/scene.js and look.js.
  {
    id: "2027-01-still-wet-streets",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Calm light on the Ordin's wet streets",
      items: [
        "The lamps mirrored in the wet streets of the Ordin's city no longer flash on and off while you look round or walk.",
      ],
    }],
  },
  {
    id: "2026-12-liss-ring-whole",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "The ring of the Liss",
        items: [
          "The great ring round the home of the Liss is one unbroken line on the space map, from every side. From afar it used to break into dots.",
          "On its dark side you see its lamps as a line of light from afar, and one by one when you come close.",
        ],
      },
    ],
  },
  // runtime/phoneLife.js memoriesIn, runtime/townPlaces.js thereOf, runtime/rostraPeople.js normalizeMessage.
  {
    id: "2026-12-full-life-no-stops",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "A full life runs smoother",
      items: [
        "Memories opens at once, on your phone and in Love life, however many people you know. With 150 of them it used to stop the game for seconds.",
        "Skipping time is quicker when you have thousands of texts.",
        "With Places open on the map, a skip no longer stops the game for seconds.",
        "The Games page, opened from Settings, shows the day your game is at now.",
      ],
    }],
  },
  // Space/world/mapsBeside.js, Space/zoom/madeReady.js picturesReady, Space/walk/solid.js.
  {
    id: "2026-12-flying-off-smoothly",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Flying off without the stops",
      items: [
        "When you fly off to a world, the picture no longer stands still for seconds at a time while its ground is made ready.",
        "Opening Space is smoother too: the planets and moons get their faces while you already look around.",
        "Shops, streets and lamps in your colonies are made ready in small steps as you come down.",
        "Everything looks as it did.",
      ],
    }],
  },
  // Row of spikes: each on the skin or cloth at its own height.
  {
    id: "2027-01-row-of-spikes",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "A row of spikes stands on the back",
      items: [
        "In the Editor, the row of spikes for somebody's back no longer hangs in the air behind them: every spike grows from the back itself.",
        "Under a shirt, a dress or a coat the spikes come through the cloth, all of them.",
        "The row bends with the back when they sit, hug or dance.",
      ],
    }],
  },
  // Game/Space/land/way.js byItself.
  {
    id: "2027-01-landing-in-seconds",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Landing no longer takes minutes",
      items: [
        "On a slow computer your ship now sets down within seconds of pressing Land, even where the picture stutters. It could take more than nine minutes.",
        "Taking off, and getting out of your ship and in again, go just as quickly there.",
      ],
    }],
  },
  // SceneMaker/page/cast.js.
  {
    id: "2027-01-ready-made-people",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Three new people, ready to use",
      items: [
        "Three new people are ready to use in the Editor, under People, \"Made for you\". Each has a face, hair and clothes of their own, and you can change anything about them.",
      ],
    }],
  },
  // Game/Map/weatherBeside.js, Game/Space/ground/laidOut.js.
  {
    id: "2026-12-skipping-time-smoothly",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Skipping time runs more smoothly",
      items: [
        "The game no longer stands still for two seconds while the picture of a colony is drawn on your Events card.",
        "The weather on the map is worked out beside the game after each skip.",
        "Long skips with colonies and jobs in space take less time.",
      ],
    }],
  },
  // pale lumps in the nostrils of 14 heads
  {
    id: "2027-01-nostrils",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Noses from below",
      items: [
        "Some faces had pale lumps in their nostrils when you looked up at them, most of all Clara, Valeria, Hanna, Vera and Rowan. Fourteen faces are mended.",
        "People you have already made are mended too.",
      ],
    }],
  },
  // whoever stood bent over backwards for it
  {
    id: "2027-01-arm-along-the-sofa",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "An arm along the back of the sofa",
      items: [
        "In the Editor, pressing \"An arm along the back of the sofa\" for somebody who stands now sits them down first. They used to stay on their feet and bend over backwards.",
      ],
    }],
  },
  // runtime/space/age/homeLandings.js, spots.js.
  {
    id: "2026-12-dry-landing-on-home-worlds",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Dry land on the home worlds",
      items: [
        "At the home of the Liss every landing place lay deep under the sea, so there was only water, or a brown island that did not belong there. All eight are on real islands now.",
        "The same is mended on 23 other home worlds of alien peoples: 163 landing places in all.",
      ],
    }],
  },
  // How people move in the Editor (SceneMaker/js/move/, docs/integration/better-moves/README.md).
  {
    id: "2027-01-people-move",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "People move like people",
      items: [
        "People in the Editor walk with real steps now: heel first, a push from the toes, and arms that swing along.",
        "Whoever stands still shifts their weight, looks away for a moment and lets their arms hang loose.",
        "Talking has hands that go with the words, one or both, each time a little differently. Whoever listens leans in, tilts their head and nods.",
        "Sit somebody down at a café table or a desk, and their hands lie on it instead of on their knees.",
        "The ready-made hug is new: she walks into his arms, they hold each other close, and no hand is in a face or in hair.",
        "Scenes you saved move this way too. Poses you saved stay as you made them, so arms you posed bent are still bent.",
      ],
    }],
  },
  // The coast of basalt at 61 Cygni II (Game/Space/open/columns.js, walk/clearSea.js, walk/falls.js).
  {
    id: "2027-01-black-columns",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The coast of black columns",
      items: [
        "61 Cygni II has shores of its own now: black stone that cooled into thousands of six-sided columns, each one standing there for you to walk on.",
        "Cliffs of columns rise straight out of a clear jade sea. Close to the shore you see the stone go on under the water.",
        "Rain falls over the edges of the cliffs in white threads, with spray at their foot.",
        "Pale lines on the stone show how high the tide comes, pulled by the other of the two worlds, which hangs large in the sky.",
        "There are nine places to come down on. Found a colony there, walk out of it, and you come to the columns.",
      ],
    }],
  },
  // Game/GameUI/settings.jsx, settingsLook.css.
  {
    id: "2026-12-settings-look",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Settings you can read",
      items: [
        "The game menu and Settings look like the other windows in your game: bigger and lighter text, and the map no longer shows through.",
        "The Settings button opens on Settings. Game, Tools and Help are beside it.",
      ],
    }],
  },
  // Game/GameUI/characterColors.js, sheet.css, laws.jsx, projects.jsx, recordChanges.jsx, power/units.css; runtime/votes.js.
  {
    id: "2026-12-easier-to-read",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Easier to read",
      items: [
        "The small grey text in You and in the law book is lighter, and the little buttons on your properties are bigger.",
        "A fortune of billions or trillions has its place at the top right of your page, under your form.",
        "Power no longer tells you of a next election whose day is long past.",
        "The history of changes gives its days as 5 May 2016.",
        "Your picked ship's bar and your list of ships no longer lie over Settings and Exit game.",
      ],
    }],
  },
  // What whoever texts him is told of the others (runtime/phoneTexts.js peopleOthersKnow), a leader's title (runtime/leadersChanged.js).
  {
    id: "2026-12-secrets-kept",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your secrets stay secret",
      items: [
        "People who text you are no longer told about your secret agents or a girlfriend you keep secret. Your intelligence service still knows everybody.",
        "Whoever writes to you knows who they are in full. A long job used to be cut off in the middle of a word.",
        "Whoever leads Germany or Austria is called Chancellor in the news of an election, not Prime Minister.",
      ],
    }],
  },
  // What is said without an AI (AI/fallbackRunner.js), answers read in the shape they were asked in (AI/answerShape.js).
  {
    id: "2026-12-steadier-answers",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Steadier answers from the AI",
      items: [
        "With no AI set up, the game now says so in plain words, and where to put your key: Settings → AI. The window that helps you set one up says what waits for it.",
        "An answer that was right but written slightly out of shape is now read, not thrown away and asked for again. That goes for texts, group chats, messages on Rostra, the dating app, meeting somebody new and suggested actions.",
        "A company you have sold or closed is no longer told to your Advisor as if it were still running.",
        "The Advisor's quick answers about money have commas in them, so £579,340,147 can be read at a glance.",
      ],
    }],
  },
  // Wages before the opening (runtime/ventures.js monthInAll), the month's own bills (runtime/growing.js), leaving the ship (Space/fly/Flight.jsx).
  {
    id: "2026-12-life-small-faults-1",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "What a business costs before it opens",
      items: [
        "A business you are still building pays its staff. Your phone, your bank and the Business pages now count those wages. They said £0 a month before.",
        "The month's report says \"Your own bills paid\" where it said every bill was. It never counted what your businesses owe.",
        "\"Leave the ship\" and Escape now work from the first moment aboard.",
      ],
    }],
  },
  // The land of ordinary worlds (docs/integration/worlds/ordinary-planets.md).
  {
    id: "2027-01-land-of-their-own",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Every planet has land of its own",
      items: [
        "Ordinary planets no longer share the same few hills. Each one now has its own land, by the kind of planet it is, and two of a kind differ.",
        "Deserts have table mountains, canyons and seas of dunes. Slate stands up in sharp blades, and black rock lies in thick old flows under dead volcanoes.",
        "On planets of ice you walk among jagged blue peaks and deep crevasses. Dry seas of salt lie flat and white, with turquoise pools.",
        "Lava runs in rivers past where you land, falls over ledges and fills the craters.",
        "Seas come into the land in bays with cliffs and rocks standing in them. Green planets have valleys with streams, and trees nobody knows from Earth.",
        "The planets that already had a look of their own stay as they are.",
      ],
    }],
  },
  // Juno's mouth opened along the wrong line
  {
    id: "2027-01-juno-laughs",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Juno laughs like everybody",
      items: [
        "When Juno laughs, grins or talks, her mouth now opens between her lips. Her teeth used to show above both of them.",
        "Lipstick follows the edges of her lips.",
        "Whoever you give her mouth to has it right as well.",
        "People you have already made are mended too.",
        "Tiny dark specks under the lower lip of a few other faces are gone too.",
        "Harper's mouth opens between her lips in the same way.",
      ],
    }],
  },
  {
    id: "2026-12-clothes-hang-well",
    kind: "minor",
    date: "2026-12-30",
    banners: [
      {
        title: "Clothes that hang as they should",
        items: [
          "Shirts, jumpers and short jackets keep an even hem while somebody walks. The leg in front no longer pulls it down to a point.",
          "Knees, calves and boots stay under skirts and dresses in every step, and under the hem when somebody sits.",
          "Satin has a soft sheen in its own colour, and crepe is matt. Neither looks like latex any more.",
          "Skirts fall smoothly from the hips.",
          "A coat that is shut to the chin hides the collar and the straps beneath it.",
        ],
      },
    ],
  },
  // Game/Space/send/ShipsPanel.jsx.
  {
    id: "2026-12-ships-on-the-bar",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your ships, one press away",
      items: [
        "Once you have a ship, there is a Ships button on the bar at the bottom. It shows all your ships and fleets, and where each of them is.",
        "Pick one, then pick where it goes: any planet, your own bases and colonies, stations, and the stars. You see how long it takes and the day it arrives.",
        "Or write its name. Every star with a name is found as well, however far off.",
        "Press Fly there, and the map opens to show your ship setting off. You can still pick the place on the map if you like.",
      ],
    }],
  },
  // Game/GameUI/phoneKit.jsx PickPerson, phonePeople.jsx.
  {
    id: "2027-01-phone-says-who",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your phone says who",
      items: [
        "A gift you send from somebody's contact card shows their name before you pay. It said \"Pick someone\" for people you hadn't met yet.",
        "Contacts no longer calls another man's wife yours. Your father's card says \"his wife\" again.",
      ],
    }],
  },
  // runtime/recordChanges.js, runtime/assets.js, runtime/space/age/backers.js.
  {
    id: "2026-12-lighter-long-games",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Long games run lighter",
      items: [
        "In a long game every small change, such as a tick in a window, made the game stop for up to a second. It is now hardly felt.",
        "A long game's save is up to half the size. It gets smaller by itself with the next thing you change.",
        "Every change that could be undone still can be.",
      ],
    }],
  },
  // The brushes where his trunks stand in for his skin (SceneMaker/js/people/clay.js).
  {
    id: "2027-01-shape-his-hips",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The Shape brushes work on his hips",
      items: [
        "In the Editor, the Shape brushes did nothing on a man’s hips while he had clothes on. Now they pull, swell, shrink, smooth and flatten there as everywhere else.",
        "His shirt, trousers and coat follow what you shape.",
      ],
    }],
  },
  // SceneMaker/js/people/opening.js, fit.js.
  {
    id: "2026-12-people-without-a-hitch",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "People appear without a hitch",
      items: [
        "The game no longer stutters for seconds each time somebody is made: in towns and streets, aboard your ship, on the Aliens page and in scenes.",
        "They get ready beside the game now, and are there sooner.",
        "They look the same as before.",
      ],
    }],
  },
  // One skin for every star (Game/Space/zoom/sunSkin.js, docs/integration/worlds/suns.md).
  {
    id: "2026-12-suns-of-boiling-gas",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The suns look real",
      items: [
        "Every kind of sun is drawn anew, on the map and from your ship: boiling gas with a darker rim, in the colours that kind of star has.",
        "Red giants have great soft cells of hot gas. Suns like ours have fine grain, dark spots and small arches of fire at the edge.",
        "Two stars that touch now share one bright neck, and their light runs together.",
        "Blue and white stars no longer look grey or greenish when you fly up to them.",
        "On the map, lava on a small planet no longer breaks up into squares, and a planet has one rim instead of two.",
      ],
    }],
  },
  // Game/Space/walk/stuff.js and around.js, cities/inCity.js, walk/hold/guests.js.
  {
    id: "2027-01-cities-open-sooner",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "The alien cities open sooner",
      items: [
        "The seven alien cities open much sooner on Windows, and the game no longer stands still while they do. They look the same as before.",
        "The canyon city of the Hurn opens at all speeds: it used to keep you waiting for a minute or more. Its red tree and the two glowing stones by the landing can no longer be walked through.",
        "On foot in a city or in one of your colonies, the picture no longer catches every few seconds as the sun moves on.",
      ],
    }],
  },
  // Game/Space/walk/scene.js, stuff.js and green.js, world/homesGl.js.
  {
    id: "2027-01-lighter-landings",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Planets get ready faster",
      items: [
        "Landing on a planet no longer keeps you waiting so long on Windows. The game used to get houses and trees ready even where there are none.",
        "The worlds of the Hurn and the Velune get ready faster on Windows too, and look the same as before.",
        "Those two worlds also ask less of your graphics card while you walk about on them.",
      ],
    }],
  },
  // Game/Space/zoom/zoomView.js, zoom/shipsOn.js, near/ShipNear.jsx.
  {
    id: "2026-12-your-ship-stays-in-sight",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your ship stays in sight",
      items: [
        "Your ship no longer disappears from the space map. Behind a world it stays at the world's edge, and on its way to the Moon it is there from any distance.",
        "In a space station it has its gold ring too when you pick it, and its name moves over when a card lies on it.",
        "Its card says which station it is in, and says that it is on the ground only when it has landed.",
      ],
    }],
  },
  // Game/GameUI/menu/ownPages.js.
  {
    id: "2026-12-second-bar",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "A second bar, and Love life",
      items: [
        "On a computer a second bar stands above the first at the bottom left, with Powers, Your legend, The Mirrors and Your three lives. Each opens straight away, in a window of its own.",
        "Love life is a window of its own, with Home and family, Memories, Lust, The bedroom and Make a scene. It is on the second bar, and in the menu under People.",
        "The lists in You and People are shorter for it. On a phone everything is where it was.",
        "The settings in People that are only for your love life have moved there too.",
      ],
    }],
  },
  // Game/Space/fly/pace.js, Game/Space/spaceView.js farSaid.
  {
    id: "2027-01-docking-in-seconds",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Docking and distances, mended",
      items: [
        "Docking at a station no longer takes minutes on a slow computer. Your ship is in the harbour within seconds, even where the picture stutters.",
        "The light on the way to another world passes just as quickly there.",
        "Lists of stars show how far the near ones really are. Luhman 16 was given as 0 light years away, and it is 6.5.",
      ],
    }],
  },
  // runtime/space/age/fields.js, Game/Space/ships/formation.js.
  {
    id: "2026-12-twin-worlds-no-crash",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Far stars with twin worlds open again",
      items: [
        "Going to one of 25 far stars, where two worlds go round each other, no longer breaks the space map.",
        "Before, the worlds of that star never came, and your ship and fleets were shown at the wrong star until you went somewhere else.",
      ],
    }],
  },
  // Game/GameUI/menu/ (Menu.jsx, UnderPath.jsx), Game/GameUI/characterTabs.js.
  {
    id: "2026-12-more-on-the-bars",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "More within reach",
      items: [
        "The bar at the bottom left has You, Power, Science and Business again, beside Phone, People and Actions.",
        "The Net stands with the other maps at the bottom right.",
        "Settings and Exit game are at the top left of every map, right under the line that says where you are.",
        "In the You window, Things is now called Equipment, and Properties has a page of its own above it.",
      ],
    }],
  },
  // The Editor's ridged horns, everywhere but on the temples (SceneMaker/js/parts/parts.js BACK).
  {
    id: "2027-01-horns-sit-right",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Ridged horns sit right",
      items: [
        "Two ridged horns on the forehead no longer cross and cover the eyes. They stand above the brows and curl back over the head.",
        "On the top of the head, the ears, the cheeks, the chin, the back of the neck and the upper back they curl back or up too, and no longer into each other or into the head.",
        "On the temples and everywhere else they are as they were. If you had turned a pair by hand in one of those places, look at it once more.",
      ],
    }],
  },
  // Game/Space/races/faceToFace.js, zoom/madeReady.js.
  {
    id: "2026-12-meeting-without-a-freeze",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Meeting other peoples without a freeze",
      items: [
        "Meeting the Liss for the first time no longer stops the game for many seconds on Windows. You see their picture at once, and they come alive on it when they are ready.",
        "The Aliens page in Space no longer stops the game each time you open it.",
        "On Windows, people get ready sooner everywhere: in scenes, in the Editor and in the streets.",
      ],
    }],
  },
  // Game/PoliticalMap/places/, runtime/townPlaces.js, runtime/ownMarkers.js.
  {
    id: "2026-12-places-and-markers",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Bars, banks and shops on the map",
      items: [
        "Press Places at the bottom of the map. The Atlas comes in close where you are, and shows the bars, restaurants, banks, shops, hotels, gyms and theatres of that town by their real names.",
        "The list has the nearest first. Press one, there or on the map, and press Go there: you are there for the day.",
        "In a bar you can have a drink or spend the evening with someone. At a bank you take out cash or pay it in. At a gym you train, and in a hotel you stay as long as you like.",
        "Wherever it is, you can plan something there, and it goes in your week.",
      ],
    }, {
      title: "Your own markers",
      items: [
        "Press Markers, then New marker, and press the map where it goes. Give it a name and a colour.",
        "Press a marker to change it or take it off. Only you see them.",
      ],
    }],
  },
  // docs/integration/humanoids/PROGRESS.md: the heads that came after the last notice of theirs get their line here until this one has reached players.
  {
    id: "2026-12-fresh-faces-4",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "New faces in the Editor",
      items: [
        "Zadie, 28, with brown eyes, arched brows and full lips, is a new face for women. Her features can be mixed with those of the other women, and new people you meet can have her face.",
        "Harper, 30, with blue-grey eyes, straight brows and a strong jaw, is a new face for women. Her features can be mixed with those of the other women, and new people you meet can have her face.",
        "Selene, 27, with dark brown eyes, arched brows and full lips, is a new face for women. Her features can be mixed with those of the other women, and new people you meet can have her face.",
      ],
    }],
  },
  // The loops of the shaders stay loops for Windows' compiler (docs/integration/worlds/quick-shaders.md).
  {
    id: "2026-12-worlds-ready-sooner",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Special worlds are ready sooner",
      items: [
        "On Windows, the lightning of a storm planet now comes soon after the planet itself. It used to take about twenty seconds.",
        "The glass world, the old copper giant and the hot springs are also ready sooner the first time you go there.",
        "All of them look the same as before.",
      ],
    }],
  },
  // Space ports to choose from near the Earth (Game/Space/fly/PortChoice.jsx, port/list.js).
  {
    id: "2027-01-choose-a-space-port",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Land at the space ports of the Earth",
      items: [
        "Fly near the Earth and choose where to land: your own space port, Cape Canaveral, Kourou, Andøya or Baikonur. Press its number and your ship stands on its field. Get out and walk about.",
        "Your launch site is on the list too. If you have it at one of the four ports everybody can land at, that port is your launch site.",
        "Lift off and you are back in space over it. You can no longer fly over the Earth's ground or land anywhere else on it, and the Earth is much lighter to draw. A ship you left elsewhere on it stands at the nearest port.",
      ],
      button: "Close",
    }],
  },
  // The Ordin's and the Berrotur's home worlds, the drying sea of Ross 154 III, the south end of the Ouranth's city.
  {
    id: "2027-01-worlds-of-stone-and-salt",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "One city from pole to pole",
      items: [
        "Once you have met the Ordin, their world is one black city from pole to pole, with lights that never go out.",
        "Land on one of its great squares and walk between the towers. The largest of them stand 1,400 metres high.",
        "From space you see hair-thin avenues, and the light gathered round the great towers.",
      ],
    }, {
      title: "Land among the stepped hills of the Berrotur",
      items: [
        "Once you have met the Berrotur, the hills of their world are cut into level fields from the water to the top, with stone walls between them.",
        "Still water stands on many of the fields and shows the sky. On others there are young shoots, ripe grain or grass.",
        "You land on a field above a bay. Paths lead up and down the hill from there.",
        "Woods stand only on the tops of the hills.",
      ],
    }, {
      title: "Inside the shell of ice",
      items: [
        "Once you have met the Hrogarn, the ice of their world is wound into one great shell, ridge upon ridge, and you see it from space.",
        "You land inside a coil of ice three kilometres wide. Walk along its floor, between a round white slope and a cliff of old blue ice.",
        "Fine ice in the air draws a ring of light round the sun.",
      ],
    }, {
      title: "The rose salt lakes",
      items: [
        "Ross 154 III was one more blue sea. Now it is drying up: lakes of rose brine lie between plains of white salt, from pole to pole.",
        "The brine is so still that the whole sky stands in it. Walk out, and the evening of a low red star is over you and under you.",
        "Look down: the water is clear, rims of white salt run through it, and cubes of salt grow under your feet.",
        "Towers of salt stand in the lakes, some as high as fifty floors. Fly between them, or walk up to one.",
        "There are eight places to come down on. Found a colony there, walk out of it, and you come to the brine.",
      ],
    }, {
      title: "The gate of the Ouranth",
      items: [
        "Turn round as you come into the city of the Ouranth: a great gate now closes the valley behind you, two folded wings of pearl between two horns that hold a small star.",
        "The gate stays shut. On both sides of it a wall full of lit windows climbs with the terraces, with round towers under feathers.",
        "The clouds over the city are gone. You see the same black sky, stars and white sun as on the shell outside, and the great ribs of the shell rise behind the wall.",
      ],
    }],
  },
  // Clothes made from found models.
  {
    id: "2027-01-dress-and-leathers",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "A black evening dress with silver chains",
      items: [
        "A short black satin dress in two parts, a draped top and a wrapped skirt, both hung with strands of silver.",
        "You find it under Clothes, with the dresses. It is put on whole: the top and the skirt can't be worn apart.",
        "It comes in its own colours and is for women. Only you put it on somebody: people the game dresses by itself never wear it.",
      ],
    }, {
      title: "Black riding leathers over blue jeans",
      items: [
        "Black leather riding trousers, open at the front and back over dark blue jeans, with a double buckle and guards from the knee down.",
        "You find them under Clothes, with the trousers. The leathers and the jeans are one piece, and any boots go under them.",
        "They come in their own colours and are for women. Only you put them on somebody: people the game dresses by itself never wear them.",
      ],
    }],
  },
  // Game/Space/world/lightning.js.
  {
    id: "2026-12-space-opens-smoothly",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Space opens without a freeze",
      items: [
        "Zooming out from the Earth no longer freezes the game for half a minute. You can carry on while space gets ready behind the map.",
        "The lightning on storm planets now loads only when you visit one. You see the planet first, and its lightning a little later.",
        "Taking off in your ship no longer freezes the game for up to a minute on Windows.",
      ],
    }],
  },
  // Every hair style of the people in the scene maker, made of thin layers of single hairs (tools/scene-maker-hair/fine.py, docs/integration/better-hair/).
  {
    id: "2026-12-new-hair",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "New hair for everybody",
      items: [
        "All 42 hairstyles in the Editor are made anew, for women and for men: fine single strands, a soft hairline, light and shade, and loose ends.",
        "Short cuts, crops and fades lie like real hair now. Curls and afros are made of hundreds of small curls.",
        "Long hair bends over the shoulders without tearing, and so do the two side braids.",
        "The styles keep their names, so everybody you have made still has the hair you gave them, only better.",
        "Every style still goes with every face, hair colour, hat and piece of clothing.",
      ],
    }, {
      title: "Sixteen new hairstyles",
      items: [
        "Nine for this world: a wild high ponytail, flipped-out layers, very long and rolled back, a shaggy mullet, short and long locs, cornrows and a bun, one side shaved, and a knot with shaved sides.",
        "Seven for other worlds, for women and for men: Crystal crown, Living vines, Tide, Ember mane, Tendrils, Feather crest and Star veil.",
        "Tide, Ember mane and Star veil have light in them. Gems, ribbons, leaves and rings keep their own colours, whatever colour the hair has.",
        "You will find them in the Editor, among the hair. Everybody else keeps the hair they have.",
      ],
    }],
  },
  // His launch site on the Earth (Game/Space/port/launch.js).
  {
    id: "2027-01-earth-launch-site",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your launch site on the Earth",
      items: [
        "The launch site you put on the Earth is there now, in the very place you chose. Fly down, land on its field, get out and walk about.",
        "Your rocket stands on its pad beside the tower, and the next one waits in the tall hall where your rockets are put together.",
        "Once your rockets come back and land, it has landing pads for them.",
        "It is built out of what the place gives, as your space port is, and lamps light the rocket by night.",
        "If you put your launch site right on top of your space port, it stands three kilometres to one side, so that both have room.",
      ],
    }],
  },
  // His space port on the Earth (Game/Space/port/, docs/integration/worlds/earth-cities.md).
  {
    id: "2027-01-earth-port",
    kind: "minor",
    date: "2026-12-30",
    banners: [{
      title: "Your space port on the Earth",
      items: [
        "Fly your ship down to the space port you built on the Earth, land on its field, get out and walk about. It stands where you put it.",
        "It is built out of what the place gives: rammed earth in a desert, white arches and red tiles by a mild sea, dark timber in the snow.",
        "It grows with your Freighters: a first one brings a ship into the landing pit, and with more of them up to three lie there side by side.",
        "Travellers cross the court to their cars, and people in the port's own clothes work round the ships.",
        "By night its masts, its hall and the lamps round each ship light it.",
      ],
    }],
  },
  // The Storm Crown, the Hush, the Scythe, the Knell, the Grasp and the Maw (docs/integration/worlds/superweapon-looks.md).
  {
    id: "2026-12-six-superweapons",
    kind: "major",
    date: "2026-12-29",
    banners: [{
      theme: "sixWeapons",
      title: "Six new superweapons",
      lead: "Six more weapons as large as a country to build at your stars. None is ever used up. These three are for the wars you want to end.",
      sections: [
        { heading: "The Storm Crown", icon: "rain", picture: "storm", items: [
          "Hang it over a country on the Earth that is at war. It winds up a storm there and counts for 500,000 soldiers against it.",
          "Over a country that fights a movement with no land of its own, it ends that war for it the same day. The Falling Legion does this too now.",
        ] },
        { heading: "The Hush", icon: "moon", picture: "hush", items: [
          "It puts out every light and engine under it. The army of the country it hangs over can't fight while it is there.",
          "Send it to a star where pirates live and they can't raid.",
        ] },
        { heading: "The Scythe", icon: "flame", picture: "scythe", items: [
          "It burns a trench through a planet's ground and empties three regions that lie side by side. It can't be used on the Earth.",
          "Everybody gets out first, and you can settle there again.",
        ] },
      ],
    }, {
      theme: "sixWeapons",
      title: "For worlds and their moons",
      lead: "Build them under Superweapons in Space. What each one costs and does is on the Rules & AI page, where you can change it.",
      sections: [
        { heading: "The Knell", icon: "note", picture: "knell", items: [
          "It shakes a planet until everything on its ground falls. The planet stays as green as it was.",
          "Stations above it aren't touched.",
        ] },
        { heading: "The Grasp", icon: "moon", picture: "grasp", items: [
          "A hand that closes round a moon and carries it off, for as much metal as all your colonies use in 25 years.",
          "Or it drops the moon on its planet, which is dead rock again.",
        ] },
        { heading: "The Maw", icon: "ship", picture: "maw", items: [
          "It eats a planet's moons, a field of asteroids, or the pirates who live at its star. Each can be eaten once.",
          "Each meal gives you 50 Cruisers.",
        ] },
      ],
      button: "To the stars",
    }],
  },
  // What was joined after 0.0.37 went out and belongs to notices that had reached players (docs/integration/worlds/home-worlds.md, alien-cities.md, space-age/long-games-mended.md).
  {
    id: "2027-01-cities-and-home-worlds",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Four more cities to walk in",
      items: [
        "Meet a people, land on their home world and walk into their city from your ship.",
        "The Hurn live in a canyon with fire in its walls. Walk up from the landing, past the ring where they fight and the singer who sings of it, to the Great Hold, where whoever has their throne waits by the fire.",
        "The Ouranth sleep all along the avenue of their city, under a star that never sets. A few are awake.",
        "The Ordin's city is one plan from pole to pole. Their machines march down the avenue, and nobody lives there but them.",
        "The green Liss have a town high up on the boughs of trees as thick as houses.",
        "In the round city of the Kessari a guard lies coiled before Ozhara's door, and Urrashan, lord of the desert clans, waits to be let in.",
      ],
      button: "Set out",
    }, {
      title: "The desert of the Kessari",
      items: [
        "Once you have met the Kessari, their world is one long summer of sand: high dunes, striped table mountains and a huge sun that never sets.",
        "Fans up to two hundred metres high stand round their city and keep the sun off it. You see them from where you land.",
        "Outside the wall people live in round houses covered in scales, and the road of the caravans comes in through a gorge.",
        "Sagebrush and rocks worn by the wind stand on the cracked floor of a lake that dried up long ago.",
      ],
    }, {
      title: "Dusk on the world of the Velune",
      items: [
        "Once you have met the Velune, you can stand by a still lake on their world, where it is always dusk.",
        "Their town hangs over the water with all its lamps lit, and the lake shows it once more, with the sky and both suns.",
        "Trees with long pale flowers grow along the shore. Silver grass and flowers cover the meadows behind it.",
      ],
    }, {
      title: "The command room over the doors",
      items: [
        "Look up at the great window of your government: behind it there is a command room now, in place of the empty seats.",
        "A wall of screens shows your town from above, plot by plot, as you have built it.",
        "In front of it a world of light hangs over a table, between desks full of screens.",
      ],
    }, {
      title: "More mended after long games",
      items: [
        "Your year counts every day of every company's money, however many you own. Home from years alone in space, Your days shows what your fortune did in all that time. And if you go back to the day you left, you can still undo the turns from before it.",
        "A job you fly stays on the screen however far out you are, and it says how it ended.",
        "When you answer something once for good, everything else of that kind that waits is answered with it. An offer that has run out no longer waits for you.",
        "Research says that it is paid from what you hold, beside what your bills come to. If a bill stays unpaid, Your month says what research took and that it brings you no Trust.",
        "See what it takes opens on what they need there. A supply route is called by the goods it carries. I closes Your things as well as opening it.",
        "When you can't pay for something round the Earth, that is said under the button you pressed, and under no other.",
      ],
    }],
  },
  // Rock of its own behind the cities of humans (Game/Space/ground/soils.js hills, walk/groundLook.js).
  {
    id: "2027-01-hills-of-their-own",
    kind: "minor",
    date: "2026-12-29",
    banners: [
      {
        title: "Hills of their own",
        items: [
          "The hills behind your cities no longer look the same on every world.",
          "Where there is no air, as on the Moon, dust lies over soft slopes and only the steepest rock shows.",
          "Mars has cliffs in thick layers, cut by gullies, with fallen rock at their feet.",
          "Round other stars the rock lies flat, leans, stands on end or has no layers at all, from world to world.",
        ],
      },
    ],
  },
  // The animals of the sea world (Game/Space/life/wild/sea.js).
  {
    id: "2027-01-lily-sea-animals",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Animals on the shore of the giant lilies",
      items: [
        "Three animals live between the pools of TRAPPIST-1 e, and you can walk up to all of them.",
        "The glow crab is as wide as a table and goes sideways. Its green eyes shine by night.",
        "The house hermit drags a stone shell along and feels its way with red claws.",
        "The pool slug creeps from pool to pool with a crest of orange spines.",
        "All three stand in the book of life.",
      ],
    }],
  },
  // The moon under the violet giant of Wolf 359 (Game/Space/open/sulphur.js, walk/fountains.js).
  {
    id: "2027-01-sulphur-moon",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "A moon of sulphur and fire",
      items: [
        "The moon of Wolf 359 V was plain grey rock. Now it is yellow sulphur with white frost, rust and black lakes, kneaded without end by the violet giant over it.",
        "Land at the first place it offers and look down: a lake of lava lies there behind steep walls in layers, black crust adrift on it and fire in its cracks.",
        "Fountains of frost stand over the plain, kilometres high. Fly round them, or into one.",
        "Walk over yellow crust that has cracked into plates, along black tongues of frozen lava and up to mountains with cliffs in bent layers.",
        "There are five places to come down on. Found a colony there, walk out of it, and you come to a lake of lava.",
      ],
    }],
  },
  // Horns cut off a finished model, among the Extras of the Editor (SceneMaker/js/parts/real.js).
  {
    id: "2027-01-ridged-horns",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Horns that look real",
      items: [
        "The Editor has a new pair of horns under Extras: Ridged horn, dark and grooved from the foot to the tip.",
        "They go on anybody, her or him, with any hair. The skin rises a little round them, so they look grown and not put on.",
        "Set their size, length, width and curve, and where they stand. Press the body to put them right there.",
        "Give them any colour: black, bone, red, or one copied from the picture.",
      ],
    }],
  },
  // docs/integration/worlds/clothes.md: clothes made from found models, one entry for each set.
  {
    id: "2026-12-blue-halter-swimsuit",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "A blue swimsuit with a gold plate",
      items: [
        "A deep blue swimsuit in gathered cloth, with a gold plate at the waist. It ties behind the neck, and with a bow on each hip.",
        "You find it under Clothes, with the underwear and swimwear. It can be worn alone, or under a sarong, a skirt or a dressing gown.",
        "It comes in its own colours and is for women. Only you put it on somebody: people the game dresses by itself never wear it.",
        "A swimsuit worn with a high pleated skirt no longer turns black above the waistband.",
      ],
    }],
  },
  {
    id: "2026-12-denim-jacket-and-skirt",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "A denim jacket and a pleated denim skirt",
      items: [
        "A short dark denim jacket, worn open, with metal buttons and turned-up sleeves. It goes over your other tops and dresses.",
        "A pleated denim skirt with pockets, a hem that swings as she walks, and dark shorts sewn in.",
        "Both come in their own colours and are for women. Only you put them on somebody: people the game dresses by itself never wear them.",
        "Under every jacket, the neckline of a T-shirt tucked into a skirt is whole again.",
      ],
    }],
  },
  {
    id: "2026-12-white-top-and-pleated-skirt",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "A white top with a black ribbon, and a pleated skirt",
      items: [
        "A short white top with puffed sleeves over a bodice of grey and white tweed. A black ribbon crosses at the front under a pearl button.",
        "A short black pleated skirt with a high waist and shorts sewn in. It moves with the legs and lies over the lap when somebody sits down.",
        "Wear them together, or either one with your other clothes.",
        "Both come in their own colours and are for women. Only you put them on somebody: people the game dresses by itself never wear them.",
      ],
    }],
  },
  {
    id: "2026-12-hooded-cape-and-corset",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "A hooded cape, a corset and boots in the Editor",
      items: [
        "A black leather corset with silver trim, laced at the front and back, with long gloves wrapped round the forearms.",
        "Black briefs with bows at the sides, under a double belt that carries a pouch.",
        "A short hooded cape with silver embroidery and a clasp. The hood is up: it turns with the head, and any hair goes inside it.",
        "Dark stockings with heeled boots. Slim trousers go into them, wide ones hang over them.",
        "All of these come in their own colours and are for women. Only you put them on somebody: people the game dresses by itself never wear them.",
        "People in shoes with a heel now walk on them properly: the heel comes down first, then the ball of the foot.",
      ],
    }],
  },
  // docs/integration/humanoids/PROGRESS.md: the heads that came after the last notice of theirs get their line here until this one has reached players.
  {
    id: "2026-12-fresh-faces-3",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Still more fresh faces in the Editor",
      items: [
        "Roxy, 26, with grey-green eyes, long lashes and full lips, is a new face for women. Her features can be mixed with those of the other women, and new people you meet can have her face.",
        "Jia, 25, with dark brown eyes, long lashes and full rosy lips, is a new face for women. Her features can be mixed with those of the other women, and new people you meet can have her face.",
      ],
    }],
  },
  // One tower over each grown city of humans (Game/Space/walk/greatTower.js; ground/houses.js says where).
  {
    id: "2027-01-great-tower",
    kind: "minor",
    date: "2026-12-29",
    banners: [
      {
        title: "The great tower",
        items: [
          "When your colony grows into a great city under an open sky, a tower rises over it, more than 200 metres high. You see it from every street and on the map.",
          "Its white ribs spread towards the ground, with rooms behind their windows, four gates, and round landing decks on arms.",
          "High up is a round room with glass all round. In the evening the whole tower is lit.",
        ],
      },
    ],
  },
  // Sending a ship by a press on the map (Game/Space/send/), first person and the guns of a fleet (Game/Space/fly/firstPerson.js, convoy.js), and three ships drawn anew.
  {
    id: "2027-01-press-where-it-goes",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Press your ship, then press where it goes",
      items: [
        "Press your ship on the space map, then the planet or star it should go to. It sets off at once, and you see it fly there.",
        "A line shows the way and the day it arrives before you press. Your ship has a gold ring, from close up to the whole galaxy, and Find me in the menu takes you to it on its way.",
        "Your fleets go the same way. What you have picked has a slim bar at the top, so no card lies over the map, and Take it back is on it.",
        "Time starts by itself when a ship sets off, and stands still again when it is there. Your own ship's journeys of more than a month go by faster.",
        "Press somewhere else on the way, and your ship turns where it is. Turn back takes it to where it came from.",
        "A journey of ten years or more asks you once first, and tells you the day you would be there.",
      ],
    }, {
      title: "First person, and guns on every ship",
      items: [
        "Press V while you fly for first person: you stand right behind the guns, in open space, in a battle and in the air over a planet.",
        "Every ship of your fleets has guns you fire yourself, also the scouts, freighters, arks and builders. They turn to where you aim.",
        "You can now take control between two planets of another star too, and fly from one to the other yourself.",
        "Take control of the Sunderer from its card: steer it from its bridge, point it at a world and hold the left mouse button to fire. It says first what is lost, and Undo takes it back.",
      ],
    }, {
      title: "Three more ships, built anew",
      items: [
        "The fighters of your fleets have a look of their own: white plates, wings that sweep forward, two heavy guns and the same band of colour as your Cruisers.",
        "Your Scouts are built anew too: slim white hulls with a great lens in the bow, and a wide dish behind the bridge.",
        "The Kestrel is built anew as well, in the shape it always had: white plates, a band of blue, and its pilot behind clear glass.",
        "Fly round a world and the fleets you have there look just as they do on the map and in a battle.",
        "Design a ship of your own and all four hulls are built anew: the Kestrel, the Anvil, the Splinter and the Bastion. So are the guns and the engines. They come in your colours, and all of them fit every hull.",
        "Size, speed and guns are as before.",
      ],
      button: "To the stars",
    }],
  },
  // The town of the green Liss (Game/Space/cities/) and the stations of seven more peoples (runtime/space/age/races.js STATIONS).
  {
    id: "2027-01-stations-of-the-peoples",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "More of the great peoples to visit",
      items: [
        "Meetings have more company: a guard and a scout stand beside Thaleira, a soldier and an old seer beside Nyvaren, a scholar beside the Ennu and an armoured breaker behind the Orrukai captain.",
        "Seven more peoples have a station over their home world: the Naiun, the Velune, the green Liss, the Hurn, the Ouranth, the Ordin and the Thrum. Dock there and walk down their streets.",
        "Some have a place of their own on a station: a Tidemother, a scholar, a cup bearer, a guard of the Liss and the one who commands them, a mask maker of the Kessari, the keeper of the oldest tree of the green Liss, and Ysrene, a captain of the violet Liss, in the Bazaar.",
        "In the station of the Ouranth nearly everybody is asleep behind violet glass. A few keep watch, and they are glad of a guest.",
        "Nobody can talk to the Thrum. On the moon they have hollowed out you can only look round, and they look back.",
      ],
      button: "To the stars",
    }],
  },
  // Three worlds each with one theme (docs/integration/worlds/world-themes.md).
  {
    id: "2027-01-three-worlds",
    kind: "major",
    date: "2026-12-29",
    banners: [{
      theme: "threeWorlds",
      scene: "coral",
      title: "A coral land",
      lead: "On Tau Ceti III the reefs grow on dry land. Fly there, get out of your ship and walk among them.",
      sections: [
        { heading: "What grows there", icon: "leaf", items: ["Table corals as wide as a street, sea fans, horns and pipes, in bone white and coral red.", "Kindle bushes glow like embers after dusk. The Gaper is rare, and there is a fire in its throat."] },
        { heading: "Woods with open ground", icon: "map", items: ["On green worlds trees and corals stand together in groups now, with open ground between them.", "The more life a world has, the larger its woods grow."] },
      ],
    }, {
      theme: "threeWorlds",
      scene: "light",
      title: "Living light",
      lead: "Eta Cassiopeiae IV is quiet and mossy by day. When the sun goes down everything that lives there begins to shine.",
      sections: [
        { heading: "Stay until dusk", icon: "moon", items: ["A light comes on at the end of every thread of the lantern clocks, and the ground lights up under them.", "A cratered moon hangs over it all, large enough to count its lakes."] },
        { heading: "New in the book of life", icon: "book", items: ["All twelve plants of the coral land and of this one have a page with a picture.", "You can give each of them a name of your own."] },
      ],
    }, {
      theme: "threeWorlds",
      scene: "works",
      title: "The lost works",
      lead: "On Lalande 21185 III robots build, haul and mend all day. Whoever they did it for is long gone, and nobody has told them to stop.",
      sections: [
        { heading: "What still goes on", icon: "gear", items: ["Machines as high as towers carry their load to and fro and never set it down.", "Cranes stand over frames that nobody moves into, and carriers drive round and round."] },
        { heading: "Who you meet", icon: "people", items: ["Nurses go from one empty bed to the next. A guard walks round a pen with nothing in it.", "A row of keepers waits in its docks while one of them looks each over.", "None of them wants anything from you."] },
      ],
      button: "To the stars",
    }],
  },
  // The outermost world of Barnard's Star, all of glass (docs/integration/worlds/exotic-planets.md). Other new worlds and skies, and the small things of the same version, get their banners here until it has reached players.
  {
    id: "2027-01-glass-world",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Land on the Hurn's home world",
      items: [
        "Once you have met the Hurn, their world has a ground of its own: red canyons, wide enough to fly through, with walls in bands of stone.",
        "Land on the floor between the walls or up on the plain, and walk from one into the other.",
        "The sky is the colour of dust, and dust blows past you along the ground.",
        "Thornbushes as dark as iron grow there.",
        "From your ship you see its dark towns along the edges of the canyons, and at night their lights.",
      ],
    }, {
      title: "Stand on the shell of the Ouranth",
      items: [
        "The home of the Ouranth is a shell round a dim star that nobody finished. Once you have met them you can land on it.",
        "You stand on dark metal plates as large as villages. The light of the star comes up through the gaps between them.",
        "Where the work stopped you can fly down between the girders and set down on the deck below.",
        "Ribs seven hundred metres high stand there in rows. Some meet as arches, most were never finished.",
      ],
    }, {
      title: "The glass world",
      items: [
        "The outermost planet of Barnard's Star is solid glass now, blue and violet all the way down.",
        "Land there and look at your feet: you see past cracks and layers of colour deep into the ground, and the sky and its star are mirrored in it.",
        "Blades of glass stand along the breaks, some taller than a tower. You see through them, and they throw blue shadows.",
        "On the map and from your ship it is one ball of banded glass.",
        "Give it air and life, and grass grows between the blades.",
      ],
    }, {
      title: "A giant like old copper",
      items: [
        "The fourth world of Kapteyn's Star, one of the oldest stars near the Sun, is a giant in green, mint and brown, like copper that has stood in the rain for ages.",
        "Its bands drift past each other and its storms turn. Look at it on the map or fly up to it in your ship.",
        "Its moon has colours to match. Land there, and the giant stands over you.",
      ],
    }, {
      title: "A world of hot springs",
      items: [
        "The fourth planet of Procyon is pale stone and hot water now, from pole to pole. From space its springs are blue eyes with amber rims.",
        "Land on the long stairs and walk along the rims between the pools. They lie one above the other, up whole hills.",
        "The water is clear, and the deeper a pool is, the bluer it is. Steam stands over the land far and near.",
        "There are eight places to come down on, by lakes, bays and white steps.",
        "Found a colony there, and you can walk out of its town to the pools.",
      ],
    }, {
      title: "A sea of giant lilies",
      items: [
        "TRAPPIST-1 e, a real world forty light years away, is no longer a plain blue sea. Sea lilies as high as towers stand in its water and hold their bowls into the wind.",
        "Land on its shore and walk over flat black rock, coloured by what the tide leaves on it, with clear pools between.",
        "Glass lilies grow round the pools, and the low sun shines through their petals. They are the young of the giants. A violet reef grows down in the water.",
        "Three of its sister worlds hang in the sky.",
        "From space it has dark land, teal shallows and a golden rim of air.",
        "The glass lily and the violet reef stand in the book of life.",
      ],
    }, {
      title: "A dragon over the red desert",
      items: [
        "Redscythes live on Alpha Centauri IV, the red desert by the blue sea: six legs, a red shell and two scythes as long as you are. They go in herds of four.",
        "A Mesa dragon belongs to each herd. It sits on a rise near by, goes up, circles, and comes down on them. The herd stands back to back with its scythes out until it has gone.",
        "Walk up to the dragon while it sits and it takes off right before you. Neither of them hurts anybody.",
        "The animals of every world stand and walk better: every foot touches the ground, on a slope too.",
      ],
    }, {
      title: "Better skies on other worlds",
      items: [
        "Two stars that touch no longer have a white disc behind them when you fly near their worlds.",
        "Stars that touch, brown dwarfs, pulsars and the other strange ones now hang in the sky as they are when you come down and when you walk there.",
        "They used to turn into a plain round sun on the way to the ground.",
        "The clouds you fly through look like real ones, with flat feet, piled tops and dark sides. They were smooth lumps before.",
        "The lightning on the thunder world of Barnard's Star is thin and sharp everywhere, without white blots.",
        "Only the thunder worlds wear lightning in the sky now. Seen from the ground, quiet worlds could have it too.",
        "Set down by night on a world with air and the stars really light the land round you now. An earlier update promised that, and it didn't work.",
        "The rim of your visor no longer shows a big star a second time, as a bright strip cut off at the edge.",
        "On high ground, clouds no longer lie like a veil across your ship and the hills.",
      ],
    }, {
      title: "Ears to mix in the Editor",
      items: [
        "Ears can be mixed too: a head can now have another's ears, as it can their eyes, nose, mouth and jaw. A face you mix also keeps the real ears of the head you began with.",
      ],
    }, {
      title: "Vehicles on other worlds",
      items: [
        "New vehicles stand where people work on other worlds: an open runabout with two seats, a closed rover with six wheels, and a loader with a case on its forks.",
        "You find them in the streets, at the first camp, the mine, the works, the garrison, building sites and the landing field.",
        "Walk round them and look closely: real treads, seats, lamps and controls, with dust in the colour of the ground there.",
      ],
    }, {
      title: "Rooms behind the windows",
      items: [
        "The windows of your cities on other worlds look into real rooms now: living rooms, kitchens, bedrooms and studies, with their furniture, plants and lamps.",
        "Behind the glass of the towers and of the government building are offices and meeting rooms.",
        "Walk past a window and the room turns with you. By day the light falls in from the street, and in the evening the lamps are on.",
      ],
    }, {
      title: "A throne, a crown and a jump drive",
      items: [
        "The hall of your government has a throne now: carved lions, dark wood and gold, on black marble at the head of the stairs.",
        "Before it, under glass on a red cushion, lies a crown with golden eagles. You see both through the doors.",
        "In the engine room of the Anvil stands a jump drive: a great core in its rings, taller than you. Climb aboard and walk round it.",
      ],
    }, {
      title: "Ground that people have walked on",
      items: [
        "The first camp, the mine and building sites stand on real ground: sand, gravel and small stones, trodden hard where people walk.",
        "Look down and you find the prints of boots and the tracks of tyres, and gear that people have put down, such as a drum of cable.",
        "There are new barriers and a new radio mast, sharp however close you come.",
      ],
    }, {
      title: "People walk like people",
      items: [
        "People in the cities, harbours and ships of space walk naturally now: the leg they stand on straightens, the heel comes down first, and the arms swing by their sides.",
        "They run like runners: a straight push from the back leg, the heels coming up behind, the arms bent and close to the body.",
        "Heavy people hold their hands clear of their hips, and when somebody stands about, their arms hang loose.",
        "Nobody loses their feet any more: wide trousers follow each leg, there is a leg under a long dress when somebody runs, and people stand on the raised paving by the towers, not in it.",
      ],
    }, {
      title: "Cards and pages out of each other's way",
      items: [
        "Science, New on Earth has more room for its thirty names.",
        "A card in space steps aside when a page like Science lies over it, and is back when you shut the page or move it away.",
        "Closed the card beside the Earth or a planet? Press Space and it is back.",
      ],
    }, {
      title: "Mended on other worlds",
      items: [
        "On the swamp, the lava world and the frozen world a wall of earth and a hole went along with you outside a town, wherever the ground sloped. They are gone.",
        "The thin high clouds over Mars no longer end in straight edges when you look down from your ship.",
        "After a fight with pirates the card of that star tells who fought there, how it ended and what it brought you in all. The page of your fleets counts what was in their stores as well.",
        "A governor on Help me asks you before every dear thing, and begins it once you say yes. The governor's card says what they want to build next, and what holds it up.",
      ],
      button: "To the stars",
    }],
  },
  // The Raptor and the Hurn warship (scripts/space-age/ship-looks/raptor.py, hurn.py).
  // The controls of a ship on its way (Game/Space/fly/FleetFlight.jsx, runtime/space/age/helm.js).
  {
    id: "2027-01-take-control",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Take control",
      items: [
        "Press your own ship or a fleet while it flies to another planet or another star, then Take control. You sit in it right where it is, on the same day.",
        "In a fleet you pick which ship you fly. The rest of the fleet stays round you wherever you go.",
        "Fly anywhere round the Sun, or through the open space between the stars. Let go, and the ship carries on by itself to where it was sent, from where you left it.",
        "Swap from one ship to another whenever you like: press M for the map, pick the next one, and take control.",
      ],
    }, {
      title: "Two ships, built anew",
      items: [
        "The Raptor, the small fighter you can buy, is built anew plate by plate. It stays sharp however near you come, and its pilot sits before lit screens.",
        "Its tips and rims are orange now, like the marks on your other ships. It flies and shoots just as before.",
        "The Hurn's warship is hammered iron now: thick scales with embers glowing between them, horns, and a forge on either side.",
      ],
      button: "To the stars",
    }],
  },
  // Suits for whoever is outside where there is no air (docs/integration/worlds/human-look.md).
  {
    id: "2026-12-space-suits",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Space suits",
      items: [
        "Where there is no air, people work outside in space suits: workers at the mine, pilots on the landing field, guards at the garrison.",
        "You see their face through the glass, and you can walk up to them and talk.",
        "The dust on a suit has the colour of the ground there.",
        "The same suits hang in the lit racks beside the doors.",
      ],
      button: "Out you go",
    }],
  },
  // docs/integration/worlds/clothes.md: clothes made from found models. The next sets get their lines here until this one has reached players.
  // Ordinary evenings with somebody (GameUI/evening/, runtime/talk/evening.js).
  {
    id: "2027-01-evenings",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "An evening together",
      items: [
        "Spend an evening with your partner or a friend. You see the two of you in a bar or on the sofa: sit down, dance, hug, kiss, or say whatever you like.",
        "Start one from a date in your week, from somebody's page in People, from the phone, or with Take her out on The Net.",
        "It works in space too. Talk to somebody you know on a walk through your colony, or to your crew aboard your ship, and press Spend the evening.",
        "Whether they say yes depends on how close you are. Only what you say to them uses the AI.",
        "Go to my place takes a partner home with you. Start a scene is now on The bedroom page in People.",
      ],
    }, {
      title: "New clothes in the Editor",
      items: [
        "A red top off the shoulder, with black thorns, laces at the side and wide flared sleeves. It is for women, in the Editor under Clothes.",
        "Dark flared jeans with red panels and worn patches, with a belt and a chain of their own.",
        "Both come in their own colours. Only you put them on somebody: people the game dresses by itself never wear them.",
      ],
    }],
  },
  // The faults of the long test games of 0.0.30 (docs/integration/space-age/long-games-mended.md).
  {
    id: "2027-01-long-games-mended",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Mended after long games",
      items: [
        "A list of people to choose a governor or an admiral from now says what each of them does for you already, and that they would leave it.",
        "The card of a fleet says one thing about where it is and where it goes. While it still loads, it says on which day it leaves.",
        "The three who offer to lead a fleet keep their home towns for as long as they offer.",
        "When a world you make green is finished, you are told so once. Its Builders stop burning fuel and wait there for your next order.",
        "Research you have no money for stands still from the first day, and nothing of it is done for free.",
        "The names of flying fleets stay on the screen, clear of their cards, and the words in the space tree are whole beside the Events. The Moon's south pole is no longer smeared from above.",
        "When somebody opens their mouth wide, a strip of neck no longer shows under the jaw.",
      ],
    }],
  },
  {
    id: "2026-12-fresh-faces-2",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "More fresh faces in the Editor",
      items: [
        "Renata, 28, with green eyes, strong brows and full lips, is a new face for women. Her features can be mixed with those of the other women, and new people you meet can have her face.",
        "Coralie, 25, with grey eyes, straight dark brows and coral lips, is a new face for women. Her features can be mixed with those of the other women, and new people you meet can have her face.",
        "Juno, 29, with brown eyes, sharp cheekbones and soft red lips, is a new face for women. Her features can be mixed with those of the other women, and new people you meet can have her face.",
        "Lenora, 30, with brown eyes, strong dark brows and a square jaw, is a new face for women. Her features can be mixed with those of the other women, and new people you meet can have her face.",
      ],
    }],
  },
  {
    id: "2026-12-fresh-faces",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Fresh faces in the Editor",
      items: [
        "Isolde, 27, with warm brown eyes, high cheekbones and pale lips, is a new face for women. Her features can be mixed with those of the other women, and new people you meet can have her face.",
      ],
    }],
  },
  {
    id: "2026-12-newest-faces",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "The newest faces in the Editor",
      items: [
        "Celeste, 28, with warm brown eyes, strong dark brows and red lips, is a new face for women. Her features can be mixed with those of the other women, and new people you meet can have her face.",
      ],
    }],
  },
  // The Earth as a ball, and his ship landing on it (Game/Globe/, Game/Space/open/relief.js, docs/integration/earth-globe/); the Earth as one large page (Game/Space/earth/EarthPanel.jsx), the buttons and pages of the clear view (menu/Menu.jsx), and a race on everybody's name (GameUI/raceTag.jsx).
  {
    id: "2027-01-earth-globe",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "The Earth as a globe",
      items: [
        "Press Globe at the bottom right, beside Political and Atlas. There is the whole Earth, turning under your pointer, with real satellite pictures for its ground.",
        "Zoom from far out in space down to a single country. The nearer you come, the finer the ground gets: mountains, rivers, deserts and forests.",
        "Every country is on it with its borders and its name, and so are the wars: the zones being fought over, and the armies as they move.",
        "Click a country or a province for the same card as on the Political map. The colours at the top, such as People or Economy, work here too.",
        "Zoom out past the whole Earth and you are in space. Come back down and you land on the globe again.",
        "Political, Atlas and The Net are still there, just as they were.",
      ],
    }, {
      title: "Land on the real Earth",
      items: [
        "In your own ship you can now fly down to the Earth and land anywhere on solid ground. The mountains, valleys, coasts and canyons are the real ones, in their real places.",
        "Get out and walk: snow on the high peaks, firs where it is cool, woods and grass where it is mild, bare rock where it is steep. It is day or night there as it really would be.",
        "Deserts have seas of sand with dunes, woods have edges and clearings, and the sea breaks white along its shores.",
        "Your ship stays where you left it. The shapes of the land come over the internet as you fly; without it you land on simpler ground.",
      ],
    }, {
      title: "The Earth on one large page",
      items: [
        "Press the Earth in space and all you have there opens on one large page: your ship, satellites, stations, launch site and port, each with its picture.",
        "Being built now shows every station and ship on its way, how far it is and the day it is ready.",
        "Build something new has a picture and a price for all you can put up round the Earth. Each part has a page of its own down the side.",
        "What your satellites do for you is counted for them alone. Before, Watching also took credit for what your research did for your soldiers.",
        "Close the small card beside a planet and a press on that planet brings it back.",
      ],
    }, {
      title: "Know what comes next in space",
      items: [
        "The solar system's small card says what you need next. Press it and you are where it is done.",
        "Earth stands at the top left wherever you are in space: one press and you are home.",
        "A world you can't go to yet lists what it takes, with the time or the price of each step, and one button does the next.",
        "When you are on another world, Find me in the menu shows you that world.",
      ],
    }, {
      title: "Closer to hand",
      items: [
        "Phone, People and Actions stand beside Menu again. The maps and the Advisor stand at the bottom right.",
        "You, People, Business, Power, Science and Actions open large again, with their pages down the side.",
        "Take a page by the bar with its name and put it where you like. It opens there next time.",
        "The small cards on the maps stay as they are.",
        "Skipping a year is quicker in a game with companies.",
      ],
    }, {
      title: "Everybody has a race",
      items: [
        "A tag with somebody's race stands beside Adult, Child or Ageless, on their page and on their contact card: Human, Liss, Hurn, Berrotur and every other people.",
        "To change it, open somebody's page, press Edit, tick Not human and choose a race.",
        "Make a race of your own there or in the Editor, with a name and a colour.",
        "In the Editor, under Face, the faces can be sorted by race, and you choose which ones are in a race of your own. Any face still goes on anybody.",
      ],
    }],
  },
  // One theme for each world: the third (docs/integration/space-age/next/world-themes.md); where people work (walk/, ground/buildings.js); the night quarter (walk/towers.js); starlight (land/scene.js).
  {
    id: "2027-01-frozen-sea",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Walk in the cities of other peoples",
      items: [
        "Land on the home world of the Kessari, the Naiun or the Velune once you have met them, and walk into their city from your ship.",
        "The Kessari live in a round city of bronze in the desert, with a bazaar all the way round it.",
        "The city of the Naiun stands at the bottom of a dark sea, round a great tree that lights it.",
        "The town of the Velune floats in a dusk that never ends, and the First Lamp burns in the middle of it.",
        "Their people are about in the streets. Stop somebody and hear what they have to say.",
      ],
      button: "To the stars",
    }, {
      title: "A frozen sea",
      items: [
        "Proxima Centauri III, the nearest frozen world round another star, is a sea under great plates of ice, with blue cracks between them that you see from space.",
        "Land there and walk through canyons of blue ice, between walls pushed up where two plates meet.",
        "Blades of clear blue ice stand on the plates, some of them as tall as a house.",
        "By night light shines up through the ice of the cracks.",
        "Rimehorns graze there, great beasts with a ridge of ice on their backs. A pack of hoarwolves goes round each herd, and when it closes in the herd stands together, horns outward.",
        "Now and then a rift spider sits beside a crack, waiting. None of them wants anything from you, and all three stand in the book of life.",
        "On the map, bare ground now looks as it does when you stand on it: Mars is red brown and no longer glowing orange, and the woods of the swamp planet Delta Pavonis III are teal and violet.",
      ],
    }, {
      title: "Mines, building sites and your first camp",
      items: [
        "The mine has rock cut in layers, heaps of what was dug up, a frame with its wheels over the shaft, conveyor bands and loaded lorries.",
        "Where something is being built, a crane has a wall on its hook, and the house goes up behind scaffolds.",
        "The first camp has round huts with windows, a tunnel between them, solar panels, and the ship your people came in, standing on its four legs.",
        "Crates, barrels and machines stand about as people leave them, some strapped to pallets, and the shipyard has a crane of steel that rides over the ship.",
        "Gun towers stand at landing fields and garrisons, and white patrol robots on tracks go round the streets.",
        "Streets are paved in the colour of their own world, trees are fuller, and shadows have soft edges.",
      ],
    }, {
      title: "The night quarter in your city's colours",
      items: [
        "The night quarter of your great cities is dark grey metal and dark glass now, with blue lines of light.",
        "The great pictures on its towers glow in cool blue, and a few in orange.",
        "From high up you see it in the same colours, on the same pale paving as the streets around it.",
      ],
    }, {
      title: "Nights you can see in",
      items: [
        "Land by night on a world with air and the stars give a little light, so you see where you set down.",
        "A land you press on the night side of a world no longer turns into a flat grey patch.",
      ],
    }],
  },
  // The Rookery, the Long Winter, the Mirror Shore and the Errant Moon with new bodies (docs/integration/space-weapons/README.md).
  {
    id: "2027-01-superweapons-anew",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Superweapons, built anew",
      items: [
        "The Rookery is a new ship: two armoured hulls five kilometres long, and between them one lit hangar with sixty-eight bays.",
        "Fly up to its side and look in: small craft stand on the floors and hang from the ceilings, and flocks of them come and go.",
        "The Long Winter now opens like a shutter: sixteen black sails turn out of an armoured hub, and the star burns through the gaps between them.",
        "The Mirror Shore is a dark armoured shell round a whole star, bright as fire inside, with towers and guns along its coasts.",
        "The Errant Moon has new gun towers with four barrels each, and white and blue lights like your other ships.",
      ],
    }, {
      title: "Strikes you can feel",
      items: [
        "The Comet Rain's strikes look like the Long Stone's now: each comet throws up dust and rock, a wave runs over the ground, and the crater glows white hot and slowly cools.",
        "The Falling Legion lands hard: every pod throws up dust and stones and stands in a crater of its own.",
        "On the map of space, the Falling Legion now comes down on the country you dropped it on.",
        "The Black Seed is seen to pull. Before it drops into the star it tears up the rocks near it and draws a stream of fire out of the star's side.",
        "No asteroids float in the dish of the Listening Dark any more.",
      ],
    }, {
      title: "Small ship, huge Sun",
      items: [
        "Your ship is small beside a world now, and a speck before the Sun. Beside a station and on your way down to the ground you see it from as near as before.",
        "On the map of space your fleets are small darts in their own colour, each with its name, and no longer as large as a country. The Sun is clearly the largest there, and Jupiter clearly larger than the Earth.",
        "A rock you aim at tells you how far it is in metres.",
        "Save and load while you are out between the planets and your ship is still out there, where you left it. Before, the way to Callisto or wherever you were going began again each time.",
      ],
      button: "To the stars",
    }, {
      title: "Three more peoples live their own lives",
      items: [
        "The Velune and the Naiun farm, mine and trade with the others, sign treaties and go to war now, whether or not you do anything about it.",
        "The Ouranth have land and stores of their own at the rim. They stay out of everybody's wars.",
      ],
    }],
  },
  {
    id: "2026-12-more-new-faces",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "More new faces in the Editor",
      items: [
        "Adrian, 25, with grey-blue eyes, dark brows and a strong jaw, is a new face for men. His eyes, nose, mouth and jaw can be mixed with those of the other men, and new people you meet can have his face too.",
        "Linnea, 28, with hazel eyes, full lips and dark brows, is a new face for women too. Her features mix as well, and new people can have her face.",
        "Tilda, 28, with grey-blue eyes, full lips and soft brown brows, is new too. Her features can be mixed as well, and new people you meet can have her face.",
        "Signe, 27, with green-grey eyes, full lips and dark liner, is a new face for women. Her features mix as well, and new people can have her face.",
        "Ylva, 27, with blue eyes, high cheekbones and a calm look, is new as well. Her features can be mixed with those of the other women, and new people you meet can have her face.",
      ],
    }],
  },
  // The pirates' hideout inside their asteroid, and what guards it (docs/integration/space-age/next/hideout.md, turrets.md).
  {
    id: "2027-01-pirates-hideout",
    kind: "major",
    date: "2026-12-29",
    banners: [{
      theme: "spaceAge",
      scene: "hideout",
      title: "The pirates' hideout",
      lead: "There is a town inside the pirates' asteroid. Fly in, land, and walk about in it, for as long as you leave it standing.",
      sections: [
        { heading: "Fly in", icon: "ship", items: ["Once you have found where the pirates live, press their rock on the map and choose Dock, or fly up to its mouth and press E."] },
        { heading: "Walk about", icon: "map", items: ["A lift goes from the landing deck down to the market. Bridges lead to the houses on the walls."] },
        { heading: "Work and trade", icon: "coins", items: ["Their job board has work you find nowhere else. There is a workshop, a bar, and stalls that buy and sell loads for your ship."] },
        { heading: "Guns round the rock", icon: "swords", items: ["Turrets and guard drones now defend their base. They leave guests alone and shoot at whoever attacks. Every number is under Rules & AI.", "Take the base, and the town is gone for good."] },
      ],
      button: "To the stars",
    }],
  },
  // What goes on round his ship: src/Game/Space/fly/wonder (docs/integration/space-age/next/wonders.md).
  {
    id: "2027-01-space-is-alive",
    kind: "major",
    date: "2026-12-29",
    banners: [{
      theme: "wonders",
      title: "Space is alive",
      lead: "Fly your own ship and look around. There is something going on out there now, near the planets, between them and at other stars.",
      sections: [
        { heading: "What is yours", icon: "ship", items: ["Your fleets lie at the worlds they are at, and ships come and go wherever people of yours live.", "A station you have ordered stands half built, with small drones at work on it."] },
        { heading: "On the way", icon: "star", items: ["Northern lights and lightning, volcanoes on Io, fountains of ice on Enceladus, fire on the Sun, and three real comets that grow their tails near the Sun.", "Fly down through the rings of Saturn, between the blocks of ice."] },
        { heading: "What lives there", icon: "moon", items: ["Something rises out of the clouds of Jupiter where you fly low over them.", "Other stars have glowing swarms, or something large in the gas that follows you. None of it can hurt you."] },
        { heading: "If it runs slowly", icon: "gear", items: ["Settings, Lighter picture of space, draws less of all this."] },
      ],
    }],
  },
  // What the owner found while playing 0.0.29 (Game/Space/ships/glide.js, near/nearSaid.js, fly/flight.js).
  {
    id: "2027-01-mended-in-space",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Your fleets fly the whole way",
      items: [
        "Send a fleet and you see it set off, cross the map and arrive, between worlds, stars and regions. Before, one with a very fast engine, or in Dev mode, was simply at the other end.",
        "Send one to another region and the map goes out, so you see all of its way.",
        "A star of a region you have opened can be pressed to send a fleet there.",
      ],
    }, {
      title: "Build buttons in space work",
      items: [
        "Round the Earth, Build opens your space stations. Before, it opened a list with nothing in it chosen.",
        "On the Errant Moon, and on land where you have a colony, Build takes you down to that colony and opens it on what to build. Before, nothing happened.",
        "Where something is still missing before you can build, Build shows what to research first.",
      ],
    }, {
      title: "The Earth by night, and quiet space",
      items: [
        "The Earth's night side is lit by its towns as they really are: from your ship you see the coasts and countries by their lights, with faint land, sea and clouds under them and a thin line of air round the edge. On the map of space its dark side is lit the same way.",
        "The practice drones that always flew about your ship are gone. When something comes at you now, it is real.",
      ],
      button: "To the stars",
    }, {
      title: "Also mended",
      items: [
        "The date and its buttons can be read in front of a bright world.",
        "The tabs on the card of a country show their whole words.",
        "On a slow computer, stepping out of your ship no longer waits for ever for the ground.",
      ],
    }],
  },
  // Six more of the great peoples (Game/Space/races/, runtime/space/age/comes.js).
  {
    id: "2027-01-six-more-peoples",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Ten more peoples of the galaxy",
      items: [
        "The Kessari lend and sell: Ozhara in her bronze scales, Ruzhan her right hand, and Gorzhun, who owns the black market. They live on a desert world.",
        "Over it hangs the Bazaar of Ozhara, a covered market in a ring where it is always night. Dock there, walk among its lamps, and stop for a word with the man who carries water.",
        "The green Liss live in the deep woods, and Thaleira speaks for them. The violet Liss walked out on their own people, and Nyvaren leads their dark ships.",
        "The Velune have four arms and wings, and fly to whatever shines brightest. Seraphel speaks for them. They carry news, on ships with wings of glass.",
        "The Ennu, tall and grey, have watched the Earth for ages. They have no world and need none.",
        "The Ordin are machines whose builders are gone. The Thrum have one mind and one hunger.",
        "The Orrukai are soldiers for hire whose world is gone. They sign with anybody who pays, on the same day. Their captain comes with his sergeant, his quartermaster and his scout.",
        "The Naiun live at the bottom of a sea with no shore. Oressa and Othraun rule it together, and both come to see you with their envoy. The Ouranth are far out at the rim, all asleep but one, and never come to anybody: go and see them.",
        "The great peoples live all round the galaxy now, each with room of its own. Nobody lives in the bright middle.",
        "The others come to you one after another in the years after your first region of the galaxy, or you find their worlds first. When, is on the Rules & AI page.",
      ],
      button: "To the stars",
    }],
  },
  // Three giants from the owner's own Thunder Orb, Violet Wraith and Blue Planet (globes.js SPARKS, world/windsGl.js sparks, world/worldTypes.js storm).
  {
    id: "2027-01-living-storms",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Living storms",
      items: [
        "Barnard's Star V is a thunder world: lightning wanders through its blue clouds by day and by night.",
        "Wolf 359 V is a violet storm with pale lights drifting in it, and Epsilon Indi b is a blue giant with peach coloured cloud.",
        "Each has a moon in colours that go with its own. Land there and watch the storm over the horizon.",
      ],
    }],
  },
  // The violet giant's moon, from the owner's own "Silver Moon" (world/worldMaps.js dyedMoon).
  {
    id: "2027-01-silver-moon",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "The Silver Moon",
      items: [
        "The moon of Belebex V, the violet storm giant, is silver blue now, with real craters and dark plains.",
        "Land on it and the violet giant stands huge in a black sky over the silver ground.",
        "The borders between a planet's regions no longer cut straight across it where they go round the back.",
      ],
    }],
  },
  // The red world with the blue seas, from the owner's own planet (public/space/worlds/redsea/, runtime/space/age/redSea.js).
  {
    id: "2027-01-red-land-blue-seas",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Red land, blue seas",
      items: [
        "Alpha Centauri IV is a world of its own now: bare red land round deep blue seas with turquoise shores.",
        "Fly down and its coasts are where you saw them. Table mountains with steep cliffs stand on the desert and out in the bays.",
        "Two suns stand in its sky, and nothing grows there until you make it.",
      ],
    }],
  },
  // Our own Venus from the owner's golden planet (public/venus/, runtime/space/age/worldThemes.js).
  {
    id: "2027-01-golden-venus",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Golden Venus",
      items: [
        "Venus is a world of burnt gold now. Its thick cloud is torn into long golden streaks, and the channels between them glow, brightest on its night side.",
        "Those channels are really there. Fly down and they are rivers of golden lava between dark plates, and you can land beside them, get out and look.",
        "Once you cool Venus down, the fire goes out, and it can turn green as before.",
      ],
    }],
  },
  // The first animal of the molten world, and the young peoples' cloaks (docs/integration/space-age/next/wild.md).
  {
    id: "2027-01-stone-and-fire",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Beetles of stone and fire",
      items: [
        "On the molten world Alpha Centauri I herds of the Cinderhorn cross the black crust: beetles as long as an elephant, with a shell of stone and fire in its cracks.",
        "Their fire grows brighter with each breath, and one can tell from afar how a herd is breathing. They scrape the rock with their horns, step aside when you come too close, and never go into the lava.",
        "A red hunter with wings nine metres wide circles over each herd. When it comes down, the beetles close up in a ring with their horns outward. It wants nothing from you.",
        "Beetle and hunter stand in the book of life like everything else that lives out there, and you can give them names of your own.",
        "Thirteen of the young peoples have new pictures. Each wears a cloak made from what grows or lives on its own world: feathers, leaves, shells, copper, grass or fur.",
      ],
    }],
  },
  // One theme for each world: the second (docs/integration/space-age/next/world-themes.md).
  {
    id: "2027-01-molten-world",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "A world of black rock and fire",
      items: [
        "Alpha Centauri I, the nearest world round another star that is hot enough to melt, is a crust of black rock with rivers of lava between its plates.",
        "The glowing cracks you see from space are really there. Fly down and they become rivers of fire, and you can land on the rock beside them, get out and look.",
        "Its sky is dark red with clouds of ash, and two of its suns hang in it.",
        "From space the seas of the swamp world Delta Pavonis III are teal now, like the pools you wade through there.",
      ],
    }],
  },
  // The giants of other stars wear whirls in the colours of their own bands (Game/Space/world/windsGl.js).
  {
    id: "2027-01-storms-on-the-giants",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Storms on the giants",
      items: [
        "Every giant planet round another star now has real whirls and storms, each in its own mixed colours: teal, amber, salmon, slate, fire and more.",
        "Its bands drift past each other and its storms turn while you watch.",
        "A giant looks the same on the map, from your ship and from the ground of its moon.",
      ],
    }],
  },
  // Who keeps the peace out there, and who doesn't (runtime/space/age/onDuty.js).
  {
    id: "2027-01-space-police",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "The space police, Jiro Ash and the Celestial Ring",
      items: [
        "Two officers of the space police stand by the lift in every harbour, and two more walk the street of every station but those of pirates and of peoples who keep their own.",
        "Their black corvettes with green light go round the stations. The officers who search your ship are the same ones.",
        "Jiro Ash hunts whoever has a price on their head. He is at one station a month, by the job board, and his ship with the red light flies outside.",
        "Two tall white guard robots walk their beat in your colonies.",
        "The Liss have a station of their own over their home, the Celestial Ring. Dock there and walk among them, between round pearl houses and still water.",
      ],
      button: "To the stars",
    }],
  },
  // What the player's own powers do up there (runtime/powerSpace.js, space/age/teleport.js).
  {
    id: "2027-01-fate-powers-in-space",
    kind: "minor",
    date: "2026-12-29",
    banners: [
      {
        title: "Your powers work in space",
        items: [
          "With Teleportation, press Teleport there on the card of any world you have stood on, or Teleport home. Your ship stays where it is.",
          "Mend heals anybody hurt in your crew, and with New Face any station lets you in while you go by another identity.",
          "Kinetic Engine makes you a pilot and gunner aboard your own ship, and Master Roboticist an engineer.",
          "Past Lives makes fleets fight better beside you, Fortune Thread brings luck in battles and with police, and Magnetism makes a people think better of you once you visit.",
          "Any power can do one of these: pick What it does in space on its page. In a game you have begun already, Kinetic Engine, Past Lives, Fortune Thread and Magnetism need that pick.",
          "What holds them back is on the Rules & AI page, under Fate powers in space. You can change or delete any of these limits.",
        ],
      },
    ],
  },
  // Every superweapon seen at its work (docs/integration/space-weapons/README.md, "Seen at work").
  {
    id: "2026-12-weapons-at-work",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Superweapons that fly, and tower over you",
      items: [
        "Press a superweapon or its name on the map of space, then press where it should go. It flies there while you watch, and does its work. The Flare Hook and the Listening Dark can stand by a world too.",
        "Fly your own ship to where one stands: they are kilometres long, with streets of lit windows, and your ship is a speck beside them.",
        "The Sunderer is a new ship, a dark dreadnought with white blades and blue light, like your own. Its bow slides apart and the beam comes out between the halves.",
        "Gun towers stand along the Rookery and the Errant Moon.",
        "Be there when a Sunderer fires. It draws light in from all round, goes dark for a moment, and fires. A wave of dust runs round the planet, the ground cracks open, and the planet bursts in front of you. The view draws back so you see all of it come apart, and returns to your ship at once if you fly on.",
        "The Core Thief is built anew: an armoured ring over three kilometres across, with six great arms. Fly to a world it works on and see molten rock pulled up through its middle while the ground round it splits.",
        "Six more are built anew, plate by plate: the Black Seed holds a real black hole in the middle of three hoops, a rope of the star's own fire runs through the Flare Hook, and the Comet Rain's comets have huge engines and long bright tails.",
        "The Falling Legion lets go hundreds of pods that burn as they fall, the Long Stone is a mountain in a cage of armour that leaves a crater of glowing cracks, and what the Listening Dark hears runs over its dish in rings of light.",
        "Every superweapon's card has a button, See it at work. See it happen shows a strike again on the card of the region or star it hit.",
        "The Falling Legion can now end the wars against the Taliban, Boko Haram and others like them, the day it lands.",
      ],
    }],
  },
  // The machines of a colony (Game/Space/walk/machines.js, walkers.js).
  {
    id: "2027-01-colony-machines",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Machines at work in your colonies",
      items: [
        "A robot on tracks goes round the streets of your colonies, and where the air is open a small drone flies over them. The robot stops when somebody stands before it.",
        "On the landing field a loader robot carries cases across, puts them down and picks them up again.",
        "Where your colony digs or builds, a drill machine four metres tall walks from spot to spot and drills. It has a seat and a window.",
        "All of them are white and grey with orange marks and blue lights, like the houses around them.",
      ],
    }],
  },
  // Towns on worlds that have grown green (docs/integration/space-age/next/walking.md).
  {
    id: "2027-01-garden-towns",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Garden towns on green worlds",
      items: [
        "Turn a world green, and your towns there grow into gardens: white towers with plants on every floor, low houses under wavy roofs with solar panels, and trees between them.",
        "A stream runs through each quarter, with paths and white bridges over it. In some quarters a glasshouse stands beside it, full of plants.",
        "Wind wheels turn beside the solar panels.",
        "A beacon with three legs and a column of blue light stands at every landing field.",
        "Your great cities have a power station: a small star held between two poles, under a heavy roof on four legs.",
        "From high up you see the same towers, streams and glasshouses, each where you find it on foot.",
      ],
    }],
  },
  // The navy's large ships, built plate by plate (Game/Space/ships/fleetShips.js).
  {
    id: "2027-01-new-cruiser",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Your great ships, built anew",
      items: [
        "Your Cruisers look like the Orionis now: white armour with orange marks over dark metal, a tower with lit decks, docks at the sides and five great engines. Everything on them is really there, so they stay sharp from close by.",
        "Your Flagships are their big sister, 315 metres long: a great gun in white rings out of the bow, a hull of its own on either side with a landing deck in it, and a tower lit from top to bottom.",
        "Both carry white gun turrets that turn towards whatever they shoot at.",
        "Your Freighters carry real containers now, five bays of them between white frames.",
        "Your Arks have a garden along their back, with homes, trees and a stream under white ribs, and boats at their sides.",
        "Your Builders have two long crane arms, round tanks and a great dish.",
        "You see them all on the maps and in the ship designer, and the warships in battles.",
      ],
      button: "To the stars",
    }],
  },
  // The look of human places (docs/integration/space-age/next/human-look.md).
  {
    id: "2027-01-cities-closer-up",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Your cities, closer up",
      items: [
        "By day the ground throws sunlight back up, so you can see the faces of people who stand in the shade, on every world you walk on.",
        "The landing field is lit from mast to mast at night.",
        "Walls are cast from the ground they stand on, with white and grey plates, small orange marks and thin blue light. Your cities have the same colours from above, with cargo, rovers and trees between the houses.",
        "Hedges have leaves, no two plants by a door are alike, and windows mirror the houses across the street.",
        "Factories, water works, power plants, laboratories and garrisons have gates, pipes, cranes, lamps and yards with rovers and cargo.",
        "Farms grow real wheat and vegetables you can walk between, and the shipyard has a hull on its slip inside scaffolds.",
      ],
      button: "Take a walk",
    }],
  },
  // The great peoples live by themselves (runtime/space/age/powers.js).
  {
    id: "2027-01-a-living-galaxy",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "The peoples of the galaxy live their own lives",
      items: [
        "The Liss, the Hurn, the Kessari, the green Liss and the Ordin farm, mine, trade with each other, sign treaties and go to war, whether or not you do anything about it.",
        "Their pages show what they have in store and what it costs there, how many warships they have, and what they think of each other, with every reason.",
        "Who holds which region of the galaxy is on the map in their colours, once you have met them.",
        "A war is announced a year ahead. You see its fleets set off, the star they fight over and the day they fight, and hear who won and what each side lost. The Thrum and the Ordin fight at their front without an end.",
        "Be at that star in a ship of your own before the day, and fight beside whichever side you like. Both remember it.",
        "What the Liss ask for a trade follows their own prices. Send any of them what it lacks, or speak between two of them for a treaty or for peace.",
      ],
    }],
  },
  // The colours of the black holes (Game/Space/zoom/holeOn.js).
  {
    id: "2027-01-black-holes-in-colour",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Black holes change their colours",
      items: [
        "The gas round a black hole glows in two colours that wind into each other as it streams round and falls in, and slowly take turns.",
        "Every black hole has its own two: fire and blue for the great one in the middle of the galaxy, sea green, gold or crimson for others.",
        "Now and then a flare lights up in the gas, is drawn out into a long curl and cools.",
      ],
    }],
  },
  // docs/integration/humanoids/PROGRESS.md: every new head of the humanoids' batch gets its line here until this one has reached players.
  {
    id: "2026-12-new-faces",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "New faces in the Editor",
      items: [
        "Maren, 28, with grey eyes, freckles and strong brows, is a new face for women. Choose her under Face when you make somebody.",
        "Her eyes, nose, mouth and jaw can be mixed with those of the other women, and theirs with hers.",
        "New people you meet can have her face too.",
      ],
    }],
  },
  // The great peoples as they look (Game/Space/races/): the Liss first.
  {
    id: "2027-01-meet-the-liss",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Meet the Liss and the Hurn",
      items: [
        "Ilvane speaks for the Liss, and she stands before you alive: on the day you meet them, and on their page under Aliens. She changes her form as she likes.",
        "Long ships in white and gold keep watch over their home, a world of warm shallow seas. One like them is the white ship that watches the solar system.",
        "Ask them for a treaty, and their seven eldest women vote on it a month later. On their page you see how each would vote today and why, and a present can turn one of them.",
        "A second people can find you now, or you them: the Hurn, five houses of warriors under one throne. Their warship comes to you some years after your first region of the galaxy.",
        "The throne stands while enough of their warships stand by it. Back whoever holds it or a rival, give a house Cruisers, or end a quarrel between two of them, and see on their page what it changes.",
      ],
      button: "To the stars",
    }],
  },
  // Plants, animals and firs one walks among on living worlds (docs/integration/space-age/next/wild.md).
  {
    id: "2027-01-wild-worlds",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "A swamp to walk in",
      items: [
        "Delta Pavonis III is one great swamp in teal and violet. Get out of your ship and walk among trees with caps like mushrooms, violet globe trees and thorn globes that shine at night.",
        "The land lies in steps of still, shallow water you can wade through, with moss, black mud and reeds whose tips glow. Violet mist hangs over the pools, and small lights drift in it.",
        "A great ringed moon hangs in its teal sky. From space the whole world has the same colours as the ground you walk on.",
        "Six animals live there and nowhere else: a walking mushroom giant, a crocodile whose back looks like roots, a snail as big as a car, a tusker with moss on its back, a spider like a fallen branch and jellyfish that hang in the air.",
        "One of the plants is mostly mouth. It turns its head to you, and snaps if you come too close. It can't hurt you.",
        "Firs grow on worlds you make green, Mars too.",
        "All that lives in the swamp is in the book of life with a picture. You can give them your own names.",
      ],
    }],
  },
  // What human places are built of and what stands in them (docs/integration/space-age/next/human-look.md, walking.md).
  {
    id: "2027-01-lived-in-cities",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Your cities look lived in",
      items: [
        "Walk in one of your young colonies: the houses have front doors with a lamp over them, pipes, sunshades and lit signs. Look through a window and there are furnished rooms behind the glass.",
        "Planters, crates and barrels stand along the streets, a rover is parked in each quarter where people live, and people stand by their doors, at the screen and beside the rover.",
        "You can tell it is another world: racks with spacesuits by the doors, walls where food grows under lamps, red dust along the houses, and a big screen with the ships that come in.",
        "Your great cities take the colour of the world they stand on. They have a grocer you can look into, and a seat of government with a lit hall behind its windows.",
        "Trees have bark, small leaves in many greens, and trunks you can see at night. People step round you instead of walking into you.",
        "The landing field has a control tower with a lit gallery, doors and signs on its houses, containers, fuel tanks and rovers waiting at its edge.",
      ],
      button: "Go for a walk",
    }],
  },
  // The clear view: one Menu button, small cards, smaller letters (src/Game/GameUI/menu/, src/Game/Space/near/).
  {
    id: "2027-01-clear-view",
    kind: "major",
    date: "2026-12-29",
    banners: [{
      theme: "clearView",
      title: "A clear view",
      lead: "The boxes round the screen are gone, the letters are smaller, and what you press says only what you need. Everything is still there, one press away.",
      sections: [
        { heading: "One Menu button", icon: "gear", items: ["Every page, every map, Settings and the way out are in one list. Press Menu at the bottom left, or Tab.", "A gold number says how many things wait for you.", "A game played as a country keeps its bars, with smaller letters."] },
        { heading: "Small cards", icon: "star", items: ["Press a planet, a colony, a fleet or your own ship and a small card opens beside it. More shows the rest, a row at a time.", "Business opens small too, with a row for each company.", "While you fly, the list of keys goes after a while. Press Keys to see it again."] },
        { heading: "The Earth's pages", icon: "map", items: ["You, People, Business, Power, Science and Actions stand at the left, with the map beside them."] },
        { heading: "Smaller letters", icon: "eye", items: ["Everything is an eighth smaller. Settings has Interface size, if you want it larger or smaller still."] },
      ],
      button: "Look around",
    }],
  },
  // Stations to dock at and walk about in (docs/integration/space-stations/README.md).
  {
    id: "2026-12-space-stations",
    kind: "major",
    date: "2026-12-29",
    banners: [{
      theme: "spaceAge",
      scene: "stations",
      title: "Space stations",
      lead: "Build a station round any world you have reached. Fly to it, dock, and walk down its street.",
      sections: [
        { heading: "Build one", icon: "map", items: ["Open Space, press a world and choose Build a station. There are three sizes, for 50, 2,000 or 20,000 people."] },
        { heading: "Dock and walk", icon: "ship", items: ["Fly near it and press E, or press it on the map and choose Dock. In the harbour, press E at the lift to go down to the street.", "People work in the harbour: one pushes a cart, and one works at your ship."] },
        { heading: "What is there", icon: "coins", items: ["Buy and sell loads for your ship, change ships, take jobs and stay in a room. The largest has a yard that builds ships."] },
        { heading: "Other owners", icon: "flag", items: ["Others can own stations too. An owner who thinks badly of you turns you away and says why. Every number is under Rules & AI."] },
        { heading: "Police", icon: "swords", items: ["Police can look through your ship when you dock where something is banned. You can throw loads out on your ship's card in Space before you get there. If they take something, you see them at work beside your ship.", "Get caught, or bring down a ship for pirates, and there is a price on your head. Pay it, or its owner keeps you out of their stations."] },
      ],
      button: "To the stars",
    }],
  },
  // The rifles the owner found and the launcher (Game/Space/arms/), and a ship's windows and crew (Game/Space/aboard/).
  {
    id: "2027-01-new-weapons-and-windows",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "New weapons, and windows that show where you are",
      items: [
        "The armoury of a garrison in one of your colonies has new rifles and pistols. Most weapons come in more than one look: press one among your Things and choose how it looks in your hand.",
        "It also sells a rocket launcher. It fires one rocket at a time, hits everyone near where it bursts, and one is enough for a pane of a dome.",
        "It sells a sword too, long or short and broad. One sweep hits everyone in front of you, and hardly anybody hears it.",
        "The windows of your ship show the ground, the city and the sky where it has landed, and the world below you in space.",
        "The ground where you land is real sand, gravel and broken stone. The Moon's craters have soft, worn rims, and forests can be seen from high up.",
        "When you buy another ship, one press on the Crew page moves each of your crew over to it.",
        "On a slow computer the screen no longer goes black for a moment while you fly or walk.",
      ],
      button: "To the armoury",
    }],
  },
  // Two ships whose shape and paint come out of files (Game/Space/fly/found.js).
  {
    id: "2027-01-orionis-and-raptor",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "New ships for you and your fleets",
      items: [
        "The Orionis: long and white, with great ring engines at its sides and its crew behind the glass. It is 32 metres long. Look at it from close by: every plate, cable and vent is really there.",
        "The Raptor: a small, fast fighter in white and gold, with a gun at the end of each wing.",
        "Both have two fast guns. Open Space, look at the Earth's card, and pick one under your own ship.",
        "Ships you fly have new engine fire: round and soft from every side.",
        "Your fleets have new ships: a flagship as long as three football pitches, Cruisers and Scouts with lit decks, masts and gun towers. You see them on the maps and in battles, where Raptors fly beside them.",
        "Cruisers you design yourself keep your design in battles too, and the rest of the fleet wears its colours.",
      ],
      button: "To the stars",
    }],
  },
  // Space, and time that runs by itself, for whoever plays as a country (docs/integration/live-time/space-as-a-country.md).
  {
    id: "2027-01-space-as-a-country",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "Take your country to space",
      items: [
        "Play as a country and open Space: put satellites up, research rockets, build stations and colonies, and send fleets.",
        "It is paid from what your Projects leave over each month. What you don't spend is kept, and what space earns is added.",
        "The Earth's card in Space shows what there is to spend now. Take it back undoes your last order.",
        "Time can run by itself as a country too: press play beside the date.",
        "Prices in space are in the currency you picked in Settings.",
      ],
    }],
  },
  // Who works on his ships (src/runtime/space/age/crewed.js).
  {
    id: "2026-12-crew-of-your-ship",
    kind: "major",
    date: "2026-12-29",
    banners: [{
      theme: "theCrew",
      title: "A crew for your ship",
      lead: "Hire people to work on your ship, walk among them, and keep them alive and on your side.",
      sections: [
        { heading: "Hire", icon: "flag", items: ["Once you have a ship, open Space and press Crew. Hire pilots, gunners, engineers and doctors wherever you are, as many as you like.", "A pilot turns your ship quicker and a gunner's shots do more harm. An engineer mends the ship quicker, and a doctor gets the hurt back on their feet."] },
        { heading: "Walk aboard", icon: "map", items: ["Walk about inside the Bastion, the Anvil and the Orionis while the crew works, eats and rests. Press E to talk to any of them.", "The other ships are only a cockpit inside. Talk to their crew from the Crew page."] },
        { heading: "Meet Vesper", icon: "star", items: ["Your ship's computer stands on the bridge as blue light. She tells you how things are when you come aboard, and you can talk to her or give her another name.", "The screens of the bridge show your real crew, fleets, colonies and pay day."] },
        { heading: "Keep them", icon: "eye", items: ["Everybody has things they like and one they can't stand, and gets better at their job.", "They want their pay on the 1st of each month. Treat them badly and they leave, rob you, tell pirates where you are, or take the ship."] },
        { heading: "Wounds", icon: "gear", items: ["When your ship is hit somebody can be hurt. Hit hard again before they are well, they can die for good."] },
      ],
      button: "Go aboard",
    }],
  },
  {
    id: "2026-12-one-solar-system",
    kind: "minor",
    date: "2026-12-29",
    banners: [{
      title: "One solar system to explore",
      items: [
        "The Sun, the planets and their moons are all round your ship at once, as large and as far apart as they really are.",
        "Point your ship at any of them and press the space bar for the hyperdrive. It slows down by itself as you come near, and you can stop anywhere on the way.",
        "Beside each world you see its name, how far it is and which of your fleets are there. Point at one to see how long your engine takes. Those days go by as you fly, on the Earth as well.",
        "Jupiter has its storms and its red spot now, and Saturn its bands of cloud and its shadow on the rings.",
        "Far out, by the red star Belebex, a violet giant full of storms goes round. Its bands drift past each other and its dark eyes turn.",
        "Leave your ship on the way and it flies on. You see it between the planets on the map of space.",
        "Fly there on the map still works, and it is how you get to the stars. How fast the hyperdrive is stands under Rules & AI.",
      ],
    }],
  },
  // Fleets and pirates that shoot back (docs/integration/space-age/next/battles.md).
  {
    id: "2027-01-space-battles",
    kind: "major",
    date: "2026-12-28",
    banners: [{
      theme: "spaceBattle",
      title: "Battles in space",
      lead: "Fly your own ship into the fight, with your fleet beside you. Shields flare, hulls break, and the pirates shoot back.",
      sections: [
        { heading: "Take the controls", icon: "ship", items: ["Fly to where the pirates live, or to a road they are about to raid, and press F to fight.", "Put your power into guns, shield or engine, and tell your fleet whom to attack.", "The pirates live in a hollow asteroid three kilometres wide. Fight them at their base and you see it behind them."] },
        { heading: "Or send a fleet", icon: "chess", items: ["When pirates are on their way, you are asked who goes, and you see how strong each side is."] },
        { heading: "What it wins and costs", icon: "coins", items: ["Take their base and all it holds, and sell what is left of their ships. Beaten warships are mended in a month, and you never die."] },
        { heading: "Where to find it", icon: "map", items: ["Open Space and press Fleets, for your own ship and your last battles. Every number is under Rules & AI."] },
      ],
      button: "To the stars",
    }],
  },
  // Votes a scenario writes itself, and stepping in to one from its card (runtime/scenarioVotes.js, stepIn.js; scripts/scenarios/rise-to-power/brexit.mjs).
  {
    id: "2026-12-brexit-you-can-change",
    kind: "major",
    date: "2026-12-28",
    banners: [{
      theme: "division",
      title: "Brexit you can change",
      lead: "In Fate: Rise to Power, Britain votes its way out of the European Union on the real days, by the real numbers. Leave it alone and it goes as it did. Step in, and it doesn't have to.",
      sections: [
        { icon: "flag", heading: "Eight votes", items: ["The referendum of June 2016, then Parliament's votes from 2017 to 2020.", "Each hangs on the one before. Britain can stay, leave with a deal, stay close, leave with nothing or vote again."] },
        { icon: "gear", heading: "Step in", items: ["Open Timeline and press the vote. Each button says what it does before you press it.", "Spend money, let your companies speak up, win MPs over, or have your politicians vote your way."] },
        { icon: "star", heading: "Or order it", items: ["With enough behind you to demand the country, you say how it goes. If you lead it, you decide.", "Every price is on the Rules & AI page, to change or delete."] },
      ],
    }],
  },
  // Fleets sent by a press on the map of space (src/Game/Space/send/).
  {
    id: "2026-12-send-fleets-on-the-map",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Send your fleets on the map",
      items: [
        "Press a fleet on the map of space, then press the planet, moon or star it should go to. It sets off at once.",
        "Point at a place first and you see the way there and the day it arrives.",
        "The fleet stays picked while you zoom out, so you can send it to another star too.",
        "Changed your mind? Press \"Take it back\" on the card. Trade, settlers and war are still ordered on the Fleets page.",
      ],
    }],
  },
  // The whole solar system round his ship, and the hyperdrive (docs/integration/space-age/next/one-system.md).
  // From space to the ground in one flight, and the keys that swap ship, map and menus (docs/integration/space-age/next/space-to-ground.md, flying.md).
  {
    id: "2026-12-down-to-the-ground",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Fly down and land",
      items: [
        "Point your ship at a world you have a place on and fly down through the clouds to the ground, with no loading screen on the way.",
        "Set down on the pad of your city or on open ground beside it, get out, and walk in.",
        "Outside you have everything you have in a city: your things, your weapons, and people to talk to.",
        "Your ship stands where you left it. Climb in and hold W to lift off again.",
        "Press M to swap between your ship and the map of space, and Tab for your phone, your people and your fleets. Time waits while you read.",
      ],
    }],
  },
  // The same buttons on every place's card (src/Game/Getting/).
  {
    id: "2026-12-one-way-anywhere",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "One way to get anywhere",
      items: [
        "Zoom in, press a place, go there. It works the same on the Earth's maps and in Space, and the buttons are at the top of every card.",
        "Go there: you travel, and the card says on what day you arrive. On the Earth you are there the same day, in any town you choose.",
        "Fly there: in your own ship, from wherever you are.",
        "Walk here: in a colony of yours, once you are in it.",
        "Stay a week, a month or until you say, or make it your home. Your plans go on where you are.",
      ],
    }],
  },
  // Deliveries, rescues, bounties and smuggling (docs/integration/space-age/next/jobs.md).
  {
    id: "2026-12-jobs-in-space",
    kind: "major",
    date: "2026-12-28",
    banners: [{
      theme: "spaceAge",
      scene: "jobs",
      title: "Jobs and bounties",
      lead: "Every place in space has a job board now. The work comes from what is really going on in your game, and you fly it yourself.",
      sections: [
        { heading: "Take a job", icon: "map", items: ["Open Space and press a world, or a colony of yours. You need a ship of your own, and loads are taken where they lie."] },
        { heading: "Fly it", icon: "star", items: ["Fly there from the card, then press Begin. You are paid once it is done, and only for the loads that arrive.", "A bounty hides among the rocks and shoots back once you find it."] },
        { heading: "Against the law", icon: "swords", items: ["Pirates have boards of their own. If a patrol catches you, you lose what you carry and the pay, never your ship."] },
        { heading: "The rules", icon: "calendar", items: ["New jobs come on the first of the month, and each has a last day. Every number is under Rules & AI."] },
      ],
      button: "To the stars",
    }],
  },
  // Walking in one's own colonies (docs/integration/space-age/next/walking.md).
  {
    id: "2026-12-walk-here",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Walk in your own colonies",
      items: [
        "Travel to one of your colonies, open its card and press Walk here: you go through its streets on foot, with the buildings you put there. A big city has a seat of government, a night quarter with neon lights, estates of flats round a garden, a dozen kinds of towers, and lamps that light the streets.",
        "Meet the people who live there. Stand near somebody and press E to talk to them, by typing, as on your phone.",
        "Under glass domes the locks let you out in your suit. Where you have made the air good, you just walk on.",
        "Every world pulls as hard as it really does, so on the Moon you jump high. Where there is no air you see the stars by day.",
        "An hour of the day takes a minute while you walk. The light goes with it, and of an evening the bar opens and others are out.",
        "Press I for your things, and 1 to 9 for the weapons you have with you. What you do counts: the dead stay dead, and a broken dome has to be mended. It is one change, with its Undo.",
      ],
    }],
  },
  // Weapons among his things (docs/integration/space-age/next/arms.md).
  {
    id: "2026-12-weapons-you-carry",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Weapons you carry",
      items: [
        "Own a pistol, a shotgun, a rifle, a long rifle, a coil rifle or a beam rifle, and carry it like anything else: in your hand, in a holster, in your backpack, or left at home.",
        "The black market on your phone sells the first four. The armoury of a garrison in one of your colonies sells all six.",
        "Build one yourself in your Workshop: say which weapon it is, and it goes among your Things when it is done.",
        "Is something you already own a weapon? Press it among your Things, then Change, and say which.",
        "Mended: press any building or free plot in a colony on the ground, and its card opens.",
      ],
    }],
  },
  // Live time on Earth beside the skips (docs/integration/live-time).
  {
    id: "2026-12-live-time",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Time runs by itself",
      items: [
        "Pause, Play and Fast stand on the date bar, beside the skips: a day a second, or a month a second.",
        "Your companies, the votes, the wars, the countries and the people in your life all move day by day while you watch.",
        "What happens is told on its own day. Time stops by itself on the day of a vote and when something needs your answer.",
        "Space goes by the same clock: your colonies and fleets move while you watch, and the Earth goes on while you fly.",
        "It asks the AI nothing. Actions you have written still wait for a skip.",
        "Undo takes you back to where you pressed Play, or to the last month it kept.",
      ],
    }],
  },
  // The first signs of somebody else out there (docs/integration/space-age/next/others.md).
  {
    id: "2026-12-not-of-the-earth",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "You're not alone out there",
      items: [
        "Your first town off the Earth finds something nobody on the Earth could have made. Later a signal comes in that nobody can read, and then a white ship that only watches. Let it, or raise your guns.",
        "Send people to live at another star, and somebody comes to speak with you. Or find them yourself: fly your own ship to a star where somebody lives, and they meet you there.",
        "Trade with them, send them presents and sign a treaty, on the new page Aliens in Space. Every reason they like you or don't is shown there.",
        "Plants and animals live on many worlds of other stars. All you find stand in the book of life, under Life in Space, each with a picture.",
        "Thirty young peoples live in the galaxy. Meet them and see what they look like, then leave them alone, watch them, trade with them or help them on.",
        "Every people has a home like no other world. Meet them, and you see it as it is, on the map and from your own ship: rings of forest, seas of floating leaves, a whole planet of terraces.",
      ],
    }],
  },
  // Dev mode, its second part (docs/integration/dev-mode/README.md).
  {
    id: "2026-12-dev-mode-anything",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Dev mode does more",
      items: [
        "Any ship can be built from the first day, as many as you like. They cost nothing to build or to keep.",
        "Ships and you yourself are anywhere the day you go, on any world of any star.",
        "Own any place: a colony on any world, any region of the galaxy, free land on the Atlas, or a home anywhere on the map.",
        "Add anybody you want to know, and change the date.",
        "Money goes up to £1,000tn now.",
      ],
    }],
  },
  // Designing his own ships (docs/integration/space-age/next/design-ships.md). It goes out with flying them: the date is the day it does.
  {
    id: "2026-12-design-ships",
    kind: "major",
    date: "2026-12-28",
    banners: [{
      theme: "spaceAge",
      scene: "design",
      title: "Design your own ships",
      lead: "Pick the hull, guns, engines and colours, then see your whole fleet wearing them.",
      sections: [
        { heading: "Put it together", icon: "gear", items: ["Open Space, press Fleets, then Design your ships.", "Four hulls, four guns and three engines, and every part fits every other. Ten paints and five engine lights."] },
        { heading: "All your ships", icon: "star", items: ["Your Cruisers take the design, and your other ships its colours, on every map.", "It costs nothing, and you can change it on any day."] },
        { heading: "When you fly it", icon: "eye", items: ["Fly it yourself once you have bought any ship. It costs nothing more.", "The hull sets how fast it is and how it turns, the gun how it shoots. Each engine is better at one thing.", "You can change the engines' numbers under Rules & AI."] },
      ],
      button: "To the yard",
    }],
  },
  // Exotic planets (docs/integration/space-age/next/exotic.md).
  {
    id: "2026-12-exotic-planets",
    kind: "minor",
    date: "2026-12-28",
    banners: [
      {
        title: "Exotic planets",
        items: [
          "Eight new kinds of planet circle other stars, from a world with one great eye of water to a giant with rings wider than any other. One of each is close to the Sun, and there are many more far out.",
          "Each gives you something once people of yours live there. An eye world grows food all year, a diamond world has diamonds to sell, a broken world has its metal lying open, and living light gives you living seeds.",
          "An aurora world powers everything round its star. A boiling giant fills up your fleets, and the docks in the rings of a vast giant build ships faster.",
          "Twin worlds circle each other, and you can settle both.",
          "There are stars like no other to find too, eight kinds of them: a failed star that only glows, a pulsar with its two turning beams, giants that would swallow the Earth, two suns that touch. A real one of each stands where it really stands, such as Rigel and VY Canis Majoris.",
          "Every number of it is on the Rules & AI page, under Exotic worlds in space.",
        ],
      },
    ],
  },
  // Somebody up there who wants his job (docs/integration/space-age/next/stands.md).
  {
    id: "2026-12-wants-your-job",
    kind: "major",
    date: "2026-12-28",
    banners: [{
      theme: "spaceAge",
      scene: "stands",
      title: "Somebody wants your job",
      lead: "An admiral or a governor who is better known than you can stand against you. They say so a year ahead, and you always keep your job.",
      sections: [
        { heading: "Who stands with whom", icon: "people", items: ["See which colonies stand with you and which with them, with every reason. A visit, a holiday or a monument can change their minds."] },
        { heading: "Four answers", icon: "chess", items: ["Make them your second, let the colonies choose, send them to a far star, or say no."] },
        { heading: "If they leave", icon: "flag", items: ["The colonies that chose them go with them. From a year later you can win them all back."] },
        { heading: "Where to find it", icon: "map", items: ["Open Space and press People. Every number is under Rules & AI."] },
      ],
      button: "To the stars",
    }],
  },
  // Monuments, holidays and what they call you (docs/integration/space-age/next/legend.md).
  {
    id: "2026-12-your-legend",
    kind: "major",
    date: "2026-12-28",
    banners: [{
      theme: "spaceAge",
      scene: "legend",
      title: "Your legend",
      lead: "Your great days in space are kept for good: the first landing, a new star, a world turned green. You decide how your people remember them.",
      sections: [
        { heading: "Put up a monument", icon: "flag", items: ["A statue, a column, an arch, a garden, a ship or a flame, for you, for whoever did it, or for the people who live there."] },
        { heading: "Give them a holiday", icon: "calendar", items: ["Name the day, and a colony keeps it every year. Those who keep it like you better."] },
        { heading: "What they call you", icon: "star", items: ["Your greatest day gives you a name up there, and people bring your great days up."] },
        { heading: "Where to find it", icon: "map", items: ["Open You and press Your legend, or press People in Space. Every number is under Rules & AI."] },
      ],
      button: "To the stars",
    }],
  },
  // Admirals and governors with a face and a wish (docs/integration/space-age/next/people.md).
  {
    id: "2026-12-people-in-space",
    kind: "major",
    date: "2026-12-28",
    banners: [{
      theme: "spaceAge",
      scene: "people",
      title: "People who matter in space",
      lead: "Your fleets have admirals now, and your worlds have governors people talk about. Each has a face, a skill and something they want.",
      sections: [
        { heading: "Choose who leads", icon: "people", items: ["Three offer to lead a fleet. Each is good at something else, and wants something else."] },
        { heading: "What they want", icon: "heart", items: ["Every few years they ask you for it. Give it, trade it or say no, and they remember."] },
        { heading: "What they are known for", icon: "star", items: ["A new star or a new colony makes them known. Their page shows every reason they are loyal, or not."] },
        { heading: "Where to find them", icon: "map", items: ["Open Space and press People. You can talk to any of them, and change every number under Rules & AI."] },
      ],
      button: "To the stars",
    }],
  },
  // The old 3D Globe option, taken out ("delete that option all togather", HazePURPLEx, 2026-12-28).
  {
    id: "2026-12-no-3d-globe",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "The 3D Globe setting is gone",
      items: [
        "The old 3D Globe option in Settings, Map could break the game, so it has been taken out.",
        "If you had it on, your game opens on the flat map again. You don't have to do anything.",
        "Space, the Moon, Mars and every other world look as they did.",
      ],
    }],
  },
  // The family tree, and a family that lives on by itself (docs/integration/family-tree/README.md).
  {
    id: "2026-12-family-tree",
    kind: "major",
    date: "2026-12-28",
    banners: [{
      theme: "familyOak",
      title: "Your family tree",
      subtitle: "From your parents to your great-grandchildren",
      lead: "See your whole family on one page, and watch it grow through the generations as the years go by.",
      sections: [
        { heading: "The tree", icon: "people", items: [
          "Open People, then Home and family, and press Family tree.",
          "Everybody stands with their parents, partners and children, with their years and what they do. Those who have died are in grey.",
          "Press somebody to see who they are to you, open their page, or see the tree from where they stand.",
          "In a long game, each line of the family folds away behind a button, and you open the one you want to follow.",
        ] },
        { heading: "A family that lives on", icon: "leaf", items: [
          "Your grown children find partners, have children of their own, take jobs and die of old age while time passes.",
          "Births, couples and deaths near you are told in your chronicle.",
          "What you or the story say about somebody always comes first.",
          "Every number behind it is on your scenario's Rules & AI page, to change or switch off.",
        ] },
        { heading: "Other families", icon: "book", items: [
          "Pick another family to see it as far as your game knows it. What isn't known stays open.",
          "Write down anybody's parents on their page, and they join the tree.",
          "A daughter's baby is now your grandchild, with its own father, and no longer listed as your child.",
        ] },
      ],
    }],
  },
  // Flying your own ship (docs/integration/space-age/next/flying.md).
  {
    id: "2026-12-your-own-ship",
    kind: "major",
    date: "2026-12-28",
    banners: [{
      theme: "yourShip",
      title: "Fly your own ship",
      lead: "Buy a ship, take the controls, and fly it round the Earth, to the planets and down to your bases.",
      sections: [
        { heading: "Your ship", icon: "star", items: ["Pick one of four ships, each with its own gun. Own them all if you like, and change between flights.", "Each costs £50 million. You need Life Support and a launch site of your own."] },
        { heading: "Fly", icon: "plane", items: ["Open Space, look at the Earth's card, and press Fly.", "The mouse steers and shoots. W, A, S and D move you, and Shift is faster.", "You hear its engine and its guns. Each of the four sounds different."] },
        { heading: "The planets", icon: "map", items: ["Press M to choose where to go, with no loading screen on the way.", "The Earth stops when you leave it, and catches up when you come home."] },
        { heading: "Land", icon: "flag", items: ["Fly close to one of your bases or colonies and press E."] },
      ],
      button: "Take the controls",
    }],
  },
  // What he does in one part and what it does in another (docs/integration/links/README.md).
  {
    id: "2026-12-what-you-do-counts",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "What you do counts everywhere",
      items: [
        "You get Fame for leading a country, winning a war, millions of customers, founding a religion, millions of followers and big discoveries.",
        "Your Fame doesn't fade while you lead a country, or while a million people buy from you or follow your religion.",
        "When you demand a country, your followers there come out into the streets for you, and the men of your boroughs stand with your robots and guards.",
        "What you do in a vote counts more for every borough you hold in that country, and more still in a race for a seat in one of them.",
        "Your companies, your streets, your religions and your Fame each list what they do elsewhere. Press a line to go there.",
        "All the numbers are on your scenario's Rules & AI page, for you to change.",
      ],
    }],
  },
  // Comets whose tail streams off them (docs/integration/space-age/next/looks.md).
  {
    id: "2026-12-comet-tails",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Comets with real tails",
      items: [
        "A comet's tail is now dust and gas that streams off it: it hangs back, bends as it swings past the star, and fades out.",
        "A comet has a soft glowing cloud round its heart, brighter the closer it is to the star.",
      ],
    }],
  },
  // Dev mode (docs/integration/dev-mode/README.md).
  {
    id: "2026-12-dev-mode",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Dev mode, for testing",
      items: [
        "A switch under Cheats, in Dev mode. It is off in every game until you switch it on, and a sign on the screen says when it is on.",
        "While it is on you can build any superweapon at any star, for nothing. It is ready at once, and does what you tell it at once.",
        "The great works cost nothing and need nothing first, and what you build in Space is finished at once.",
        "Set your money to what you like, find all research, and finish everything you are building.",
        "Switch it off and the usual rules are back. What you made stays, and each change has its Undo.",
      ],
    }],
  },
  // Ten more superweapons (docs/integration/space-weapons/README.md).
  {
    id: "2026-12-ten-superweapons",
    kind: "major",
    date: "2026-12-28",
    banners: [{
      theme: "spaceAge",
      scene: "tenWeapons",
      title: "Ten more superweapons",
      lead: "Freeze a world, fold a star, or drop an army from the Sun.",
      sections: [
        { heading: "For war", icon: "swords", items: ["The Rookery is a carrier as long as a country, full of robot craft. It counts as 200 Cruisers, and pirates keep away from it.", "The Falling Legion drops a million robot soldiers into a war on the Earth. The Long Stone empties one region and leaves a crater you can see from space."] },
        { heading: "For whole worlds", icon: "map", items: ["The Long Winter is a shade as wide as a world. Hang it before a planet and it freezes over, until you take it away.", "The Comet Rain makes a sea world out of a dry one. The Core Thief takes a world's heart, and with it more metal than you can use."] },
        { heading: "For the stars", icon: "star", items: ["The Flare Hook burns the pirates at a star, the Listening Dark hears their raids before they come, and the Mirror Shore keeps them away from a star for good.", "The Black Seed folds a star into a black hole, with your worlds still round it."] },
        { heading: "Where to find them", icon: "eye", items: ["Open Space, zoom out to the galaxy, and its card says what each one needs. You can change them all under Rules & AI."] },
      ],
      button: "To the stars",
    }],
  },
  // The slower climb to the stars (docs/integration/space-age/next/slower-climb.md).
  {
    id: "2026-12-slower-climb",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "The climb to the stars",
      items: [
        "The first years in space are as quick as ever. After that, great discoveries take longer, and each needs something you have done out there: people at other stars, green worlds, great cities.",
        "Each discovery's card shows what it needs and how far you are.",
        "Your first region of the galaxy begins once your people live at five other stars.",
        "The great works open sooner, from three regions on.",
        "The Vault gives you the way to faster than light, and you find Warp One yourself.",
        "You can change every one of these numbers under Rules & AI.",
      ],
    }],
  },
  // The middle of the map high over the galaxy (Game/Space/zoom/levels.js `outwards`, `inGalaxy`).
  {
    id: "2026-12-space-map-steady",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "The map of space stays with you",
      items: [
        "Scroll out anywhere in the galaxy and the map stays over that spot. It used to throw you far out into empty, black space.",
        "Scrolling and dragging stop at the edge of the galaxy, so you can't get lost outside it.",
        "Scroll in near the edge and you come to a star there, and not to the last star you visited.",
        "When you fly back to a star from far away, the map rises, crosses over and comes down, so you see where you are going.",
      ],
    }],
  },
  // Sound and music for space (docs/integration/space-sound/README.md).
  {
    id: "2026-12-space-sound",
    kind: "minor",
    date: "2026-12-28",
    banners: [
      {
        title: "Space has sound",
        items: [
          "Space has its own music now: a quiet piece for looking around, and two techno pieces. They take turns.",
          "Go close to a black hole and you hear it hum. The closer you are, the louder it gets.",
          "Send a fleet to another star and you hear its hyperdrive.",
          "Sound effects have their own volume now: Settings, Sound.",
        ],
      },
    ],
  },
  // Black holes and comets as things in space (docs/integration/space-age/next/looks.md).
  {
    id: "2026-12-space-in-motion",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Black holes to fly round",
      items: [
        "Drag to fly all the way round a black hole: see its ring from above, along its edge and from below.",
        "Stars and gas behind a black hole bend round it.",
        "Comets move along their paths while you watch, with the tail always pointing away from the star.",
      ],
    }],
  },
  // Plots between the Atlas's real streets (docs/integration/atlas-plots/finding-plots.md).
  {
    id: "2026-12-street-plots",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Every block on the Atlas is a plot",
      items: [
        "Zoom in on the Atlas until you see the streets, and point anywhere between them: the plot of land there gets an outline.",
        "Press a plot to open its card: the streets round it, its size, how many buildings are on it, how tall the tallest is, and what the land is mostly used for.",
        "It works on real streets all over the world. It needs the internet, as the Atlas's streets do.",
        "Every plot has a price, and every owner sells. Buy all of it, or as many hectares of a field as you want.",
        "Build homes or offices on it, as many floors as you like. The card says what it costs, when it's ready and what it brings in before you press.",
        "Your plots have a gold line on the map. They bring in rent at every time skip, and you can sell them again.",
        "The page after a time skip says when a building is ready, or has stopped because the money ran out. The province's card lists your plots there: press one to go to it.",
        "Your Advisor and the story know which plots you own.",
        "Every number behind the prices and the building is on your scenario's Rules & AI page, for you to change.",
      ],
    }],
  },
  // A cult that becomes a religion (docs/integration/religions/README.md).
  {
    id: "2026-12-cult-to-religion",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "From cult to religion",
      items: [
        "Turn a cult of yours into a religion, on People under Your followers: everybody who follows it comes along.",
        "Its followers climb the cult's ranks and give more in each one.",
        "Countries can recognise it as a religion: once enough people there follow it, or when you ask and your say there is high enough. Followers there give more.",
      ],
    }],
  },
  // Ordinary scenes, with family or a politician in them (SceneMaker/js/page/ordinary.js).
  {
    id: "2026-12-ordinary-scenes",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Ordinary scenes, put right",
      items: [
        "When something doesn't go in an ordinary scene, it is undone completely: nobody is left lying across anybody else.",
      ],
    }],
  },
  // Goods for late in space (docs/integration/space-age/next/goods.md).
  {
    id: "2026-12-rare-goods",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Rare goods in space",
      items: [
        "Worlds you've made green now give living seeds. Sow them on the next one and it turns green sooner.",
        "Build works beside a black hole and grow crystals that speed up your research.",
        "Buy star charts to far worlds where somebody lived long ago. Dig up what they left, sell it to whoever bids, or show it at home.",
        "Every world makes a luxury of its own, and your great cities want them all.",
        "Turn spare food into feasts for people who want something of their own, and spare fuel into starlight fuel for countries.",
        "Tell your space Advisor what to do with any of them.",
      ],
    }],
  },
  // The superweapons, and ships that are smaller and glide (docs/integration/space-weapons/README.md, space-age/fleets-flying.md).
  {
    id: "2026-12-superweapons",
    kind: "major",
    date: "2026-12-28",
    banners: [{
      theme: "spaceAge",
      scene: "weapons",
      title: "Two superweapons",
      lead: "Destroy a planet and watch it break apart, or fly a moon of your own.",
      sections: [
        { heading: "The Sunderer", icon: "swords", items: ["The Sunderer is a satellite that opens up and breaks a planet apart with one beam. Everybody gets out first, you watch it happen, and a field of asteroids is left for your Freighters."] },
        { heading: "The Errant Moon", icon: "star", items: ["The Errant Moon is a moon of steel you fly from star to star. Up to a billion people live on it, and so can you."] },
        { heading: "Where to find them", icon: "map", items: ["Open Space, zoom out to the galaxy, and its card says what each one needs. You can change both under Rules & AI."] },
        { heading: "Your ships", icon: "eye", items: ["Ships are smaller beside the worlds they fly round.", "Skip time with Space open, and watch your ships fly along their way."] },
      ],
      button: "To the stars",
    }],
  },
  // A wrong age, put right (docs/integration/ages-and-marks/wrong-ages.md).
  {
    id: "2026-12-wrong-ages",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Put a wrong age right",
      items: [
        "Got an adult's age wrong? Tell your Advisor their right age, or type it on their page.",
        "It's put right on their card and in the rest of your records.",
      ],
    }],
  },
  // Religions, told to the Advisor (docs/integration/religions/README.md).
  {
    id: "2026-12-religions-advisor",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Religions through your Advisor",
      items: [
        "Tell your Advisor to found a religion, and say where and what it teaches.",
        "Tell it to begin a religion somewhere new, or to give it a place of worship.",
        "Tell it to have a religion take a side in a vote, call its followers to a war, or call for peace.",
      ],
    }],
  },
  // Religions (docs/integration/religions/README.md).
  {
    id: "2026-12-religions",
    kind: "major",
    date: "2026-12-28",
    banners: [{
      theme: "mosaic",
      title: "Religions",
      lead: "Every country has its real religions now. They change over the years, and you can found one of your own.",
      sections: [
        { heading: "On the map", icon: "map", items: [
          "Press Religion on the Political map. Each place has the colour of its largest religion, stronger where more people share it.",
          "Press a place to see all of its religions, with their branches.",
          "How many follow each changes month by month, as it really does in each country.",
        ] },
        { heading: "Found your own", icon: "star", items: [
          "Press Found a religion on that map: give it a name, a colour, what it teaches and where it begins.",
          "It grows by itself, faster the better known you are and where people are unhappy.",
          "Begin any religion in another place, or pay for a place of worship there.",
        ] },
        { heading: "What it does", icon: "people", items: [
          "Followers of yours give you money each month and add to your say in their country.",
          "Your religion can take a side in a vote, send followers to a war, or call for peace.",
          "A country can make one religion official, or control or ban one.",
        ] },
        { heading: "Yours to decide", icon: "book", items: [
          "Write down what you believe on You, and what anybody else believes on their page. The game never fills it in.",
          "Every number is on the scenario's Rules & AI page, under Religion.",
        ] },
      ],
    }],
  },
  // Faults of space found by playing it a whole night (docs/integration/space-age/next/playing.md).
  {
    id: "2026-12-space-put-right",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Space, put right",
      items: [
        "Your base on the Moon stands on grey ground again when you come back to it, not among seas and grass.",
        "The buttons that ask for a launch site open the list of places to build one.",
        "Your year's page counts the right days, and says how often a sum was paid.",
        "What you need next names sums and numbers you can really press.",
      ],
    }],
  },
  // Known faults outside space, mended (docs/integration/bugs-outside-space/night-28-dec.md).
  {
    id: "2026-12-known-faults",
    kind: "minor",
    date: "2026-12-28",
    banners: [{
      title: "Known faults, mended",
      items: [
        "An Action that sends your own robots, guards or units sends as many as it says, even if you had fewer or they were still being made.",
        "A war's name says \"the United States\" and \"the United Kingdom\" on every page.",
        "Exporting a game of Fate no longer asks you about its map, which every copy of the game has.",
        "What you order without a page of its own, such as standing for a seat, is in Record of changes in You, Settings, and can be undone there.",
        "The event that tells of a peace no longer shows two new armies, and the Atlas keeps its ground however often you visit Space.",
        "Settings, Diagnostics says that the log can hold names and story from your game, and not to put all of it in a public report.",
      ],
    }],
  },
  // Panels that fold, and a line that says what the map shows (docs/integration/usability/folding-panels.md).
  {
    id: "2026-12-folding-panels",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Panels that fold, and always knowing where you are",
      items: [
        "Press – on the panel at the right of a map to fold it down to its name. Press the name to open it again.",
        "A folded panel stays folded on every map, in space and on the Net, until you open it.",
        "The Advisor folds to a tab at the edge of the screen.",
        "A line at the top left of the map says which country you are looking at.",
        "When the country you have open is off the screen, the line says so, with a button to go to it. The rest of the map keeps its colours.",
        "A country's panel no longer covers the one in space as you zoom out.",
      ],
    }],
  },
  // The Political map from far off (docs/integration/map-zoom/report.md).
  {
    id: "2026-12-clearer-map",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "A clearer map",
      items: [
        "With a country open on Political, the rest of the world keeps its colours as you zoom out. The one you opened has a white line round it.",
        "The sea is slate blue, with a paler edge along the coasts.",
        "War marks move off the names of countries wherever there is room.",
      ],
    }],
  },
  // Taken out at his word (docs/integration/code-scan/report.md).
  {
    id: "2026-12-less-behind-the-scenes",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Less behind the scenes",
      items: [
        "Discord is no longer told what you play. The setting for it is gone too.",
        "Every politician's card has the same choices of height, build, eyes and hair as anybody's.",
      ],
    }],
  },
  // More of the rules, his to change (docs/integration/open-rules/README.md).
  {
    id: "2026-12-more-rules",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "More rules, yours to change",
      items: [
        "The most of each thing you can have, how the AI lays out its answers and how a new scenario is made are on the Rules & AI page too.",
        "Lowering a number never removes what a game already has. It only stops new ones.",
        "With \"cash only\" deleted, the phone's Shop takes money from your bank too.",
        "Press a fleet on a map and the Fleets page opens at that fleet, however long the list is.",
      ],
    }],
  },
  // Everything the game tells the AI, his to change (docs/integration/open-rules/README.md).
  {
    id: "2026-12-every-rule",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Every rule, yours to change",
      items: [
        "Every rule the game gives your AI is on the scenario's Rules & AI page now. Change one, delete one, or put it back.",
        "The numbers the game keeps to are there too, such as how many things a month wait for your answer.",
        "Politicians and your family can be in any ordinary scene you make: a speech, a dinner, a walk.",
        "Everybody in power has the same page and the same buttons.",
      ],
    }],
  },
  // Smaller or larger panels (docs/integration/interface-size/README.md).
  {
    id: "2026-12-interface-size",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Interface size",
      items: [
        "Settings has a new choice under Display: 80%, 90%, 100% or 110%. Smaller panels leave more room for the map.",
        "It changes at once, the Advisor too, and small letters stay large enough to read.",
        "On Windows, Ctrl with + or - changes the same size, and the game remembers it.",
      ],
    }],
  },
  // The flat maps have no edge (docs/integration/maps-go-round/report.md).
  {
    id: "2026-12-maps-go-round",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "The maps go round",
      items: [
        "Drag Political, the Atlas or The Net sideways for as long as you like: no edge, and no more black at the side.",
        "Zoomed right out, the world carries on at both sides, and you can press a country wherever you see it.",
        "Strikes, satellites and the lines on The Net go over the Pacific, and Find me takes the shorter way.",
        "The game's menu is no longer see-through over the Political map.",
      ],
    }],
  },
  // docs/integration/fate-name/
  {
    id: "2026-12-called-fate",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "The game is called Fate",
      items: [
        "The game is now called Fate, on the start screen and everywhere you read its name.",
        "It is played alone: Lobbies is gone, and so is every way of playing with others.",
        "Importing a game or scenario somebody made works as before.",
        "Inside a game, the bar at the top left shows the scenario, who you are and the date.",
      ],
    }],
  },
  // What a new game hid (docs/integration/found-at-once/).
  {
    id: "2026-12-found-at-once",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Easier to find",
      items: [
        "People has a new page, Make a scene. It opens the whole scene maker, and you don't have to be in a scene first.",
        "You're the same man everywhere: your picture in Things, the scene maker and every scene show one face, in the clothes you have on. Clothes you pick in the scene maker stay until you change in Things.",
        "The Net: your AIs run three systems by themselves, so you can break in from the first day, before you own a data centre.",
        "Power, Votes and laws shows how much of the House is yours, and opens the House, Europe or your web.",
        "The House and Europe can be looked at before anybody of yours sits there.",
        "Fate: Rise to Power is in your list of scenarios. There's nothing to import.",
      ],
    }],
  },
  // GameUI/you/StorySoFar.jsx, runtime/storySoFar.js (docs/integration/story-so-far/).
  {
    id: "2026-12-story-so-far",
    kind: "minor",
    date: "2026-12-27",
    banners: [
      {
        title: "Your story so far",
        items: [
          "Your whole campaign has a page of its own now. Open You and press Your story so far.",
          "It goes back month by month: who you met and married, the work you took, the votes you won, your businesses, wars, finds and first rockets.",
          "Press any line to go to that person, company or place. Back brings you to the same line.",
          "Show only people, work and money, power, science and space, or the world.",
          "It works on the campaign you already have.",
        ],
      },
    ],
  },
  // The space age (runtime/space/age/, Game/Space/; docs/integration/space-age/build.md). It grows a stage at a time: each part adds its own page.
  {
    id: "2026-12-space-age",
    kind: "major",
    date: "2026-12-27",
    banners: [
      {
        theme: "spaceAge",
        scene: "map",
        title: "One map of space",
        lead: "Zoom from the ground of Mars to the whole galaxy, and stop anywhere on the way. It takes the place of the old Space screen and of the flat maps of the Moon and Mars.",
        sections: [
          { heading: "Get about", icon: "map", items: ["Press Space, or keep scrolling out from Political, and you rise off the Earth. Scroll back in to come home.", "Scroll in on a planet, a star or a region to go there, or press a level on the left."] },
          { heading: "Look anywhere, today", icon: "eye", items: ["All of it is open from the first day, down to the ground of other worlds. Getting there is up to you.", "Running a country? You see the same map, with every country's bases on it.", "This update needs a new game."] },
          { heading: "One card beside it", icon: "book", items: ["The card on the right is about where you are: what you can do there, and the food, metal, fuel and power it makes and needs.", "What you need next tells you what is about to run out, or the next step, what it costs, and takes you there.", "Before you pay for something far away, it says how long its ship takes and where you would have it sooner.", "The number on Space takes you straight to what waits for you. Changed your mind? Take it back stands where you gave the order.", "If the map runs slowly it draws a lighter picture by itself. You can choose that in the settings too, under Reduce motion."] },
        ],
        button: "Lift off",
      },
      {
        theme: "spaceAge",
        scene: "green",
        title: "Worlds of your own",
        lead: "Settle Mars region by region, build a city on it, then bring the rain. The mountains, canyons and lowlands are the real ones.",
        sections: [
          { heading: "Pick your ground", icon: "map", items: ["Mars has 32 regions, and every other solid world has places to come down. Each is good for something: ice, metal, sun or flat land.", "Several colonies fit on one world."] },
          { heading: "Build it up", icon: "gear", items: ["Your first people have a camp on the ground from the day they land. A base becomes a town, then a city, then a world. Choose what stands where on its own ground in 3D.", "Or give the world a governor: somebody you know, somebody who lives there, or an AI. Leave it all to them, or have them ask you first. Their card tells you what they built and what is better since.", "Promote the best one to a whole star, and later to a region of the galaxy. They swap a building there is too much of for one your people are short of.", "Signs over a colony show what is being built, a strike, a storm on its way, and who governs."] },
          { heading: "Make it green", icon: "sun", items: ["Bring air, warmth, water and life. The sea fills the lowest ground first, then come grass and forest, and people walk outside.", "It takes your power, metal, fuel and food, and stays green for good."] },
        ],
        button: "Break ground",
      },
      {
        theme: "spaceAge",
        scene: "tree",
        title: "Space research",
        lead: "Space has a tree of its own: 85 technologies, from your first rocket to doors across the galaxy, and it never comes to an end.",
        sections: [
          { heading: "Pick where you're going", icon: "map", items: ["Open Space and press Research. Press the one you want, and everything it needs first is taken up by itself.", "The way to it lights up in gold, with the day you'll have it."] },
          { heading: "As fast as you are", icon: "star", items: ["Your mind, your powers, your AIs and your best laboratory all speed it up.", "One choice sets what you spend on all of it. If you can't pay for a day it waits: nothing is lost and nothing is owed.", "After a skip you see what each find does for you, and one press takes you to it."] },
          { heading: "Better goods", icon: "gear", items: ["Some finds open the next stage of what your worlds live on: titanium after steel, fusion fuel after rocket fuel. Each says so on its card.", "Twenty more are under Places and people. Titan's seas and a dead star want somebody of yours there first.", "Past the end of a line it goes on in steps. Each brings one of two things, and you choose which."] },
        ],
        button: "Open the way",
      },
      {
        theme: "spaceAge",
        scene: "earth",
        title: "New on Earth",
        lead: "Thirty things to find without leaving the ground, and maps of the Earth that feed what you do above it.",
        sections: [
          { heading: "On the Science screen", icon: "gear", items: ["Open Science and press New on Earth. All five lines can work at once, beside everything you have in space.", "Each one moves something you already have, from how fast you heal to what your homes bring in."] },
          { heading: "Stay the age you are", icon: "heart", items: ["Find No More Ageing and you can stop growing older, and give the same to people you know.", "It is only for people who are 21 or older by what is written on their card."] },
          { heading: "Your maps work for space", icon: "map", items: ["Political, the Atlas and the Net each say at the top what they can do for you in space.", "Build a port on the Atlas and your Freighters land there. Launch from near the equator and it costs less.", "With a satellite of yours up, a break-in on the Net takes half the days.", "Sell a country medicine, metal or power from your colonies. Its hospitals get better or its prices fall, and it comes to need you. Its card in Space says what it buys."] },
        ],
        button: "Get to work",
      },
      {
        theme: "spaceAge",
        scene: "fleets",
        title: "Ships and fleets",
        lead: "Build ships over the Earth, put them into fleets, and give each fleet one order. It goes on with that by itself until you say otherwise.",
        sections: [
          { heading: "Nine orders", icon: "gear", items: ["Find the Orbital Dock, then open Space and press Fleets.", "Go somewhere, trade, carry settlers, make a world green, fight, guard, stand over a country, bring help, or come home."] },
          { heading: "Over the Earth", icon: "swords", items: ["Cruisers count in a war, and when you demand something of a country.", "Freighters land with doctors and food. Power from the Sun and metal from the asteroids make countries need you."] },
          { heading: "Between the stars", icon: "star", items: ["Open a route on a star's card, and what it has to spare goes to another every month.", "Pirates may take a load, never a ship, and later they turn up in the far regions too. A Cruiser at the far end keeps a road safe.", "Find a better engine and every ship has it at its next port."] },
        ],
        button: "Launch",
      },
      {
        theme: "spaceAge",
        scene: "you",
        title: "Your life up there",
        lead: "Go to any world a ship of yours can reach, or live aboard your flagship, with whoever you like.",
        sections: [
          { heading: "Go yourself", icon: "heart", items: ["Open Space, go to a world and press Go there yourself. Choose who comes and how long you stay.", "Your plans, dates and calls go on up there, and nobody on Earth can arrest you.", "Scenes up there play in a home under a dome or aboard your ship, with that world outside the window."] },
          { heading: "Something every month", icon: "book", items: ["Your colonies write home, post on Rostra, and now and then leave something for you to decide. Tick a box, and you are not asked the same thing again.", "About once a year there's a surprise: a storm, a failed harvest, or a find two colonies both want. You hear of a storm a month before.", "The biggest thing in a skip comes first, with a picture. Press it and you are there."] },
          { heading: "Or stop the Earth", icon: "sun", items: ["Once you're up there, press Stop the Earth on the Timeline or in Space. Then only space moves on: a month, a year or ten years at a press, as often as you like.", "Each planet sends you one report of all that happened there. Press it to go and see. And you are stopped in good time before a colony runs out of food.", "Nothing goes against you on Earth meanwhile. Go home, and one page tells you all you missed: the votes, who leads now, and who was born.", "Not what you wanted? Back to the day you left takes back all of it."] },
        ],
        button: "Pack a bag",
      },
      {
        theme: "spaceAge",
        scene: "theirs",
        title: "Who else is up there",
        lead: "You are not alone in space. Countries go up beside you, and in time your own people come to want something of their own.",
        sections: [
          { heading: "The countries", icon: "flag", items: ["They go up on the days they really did, and later have bases of their own on the Moon and Mars. Give one a technology of yours and it comes to need you.", "Where your grip is strong enough, a country backs you with people or factories. Open Political and press Backers."] },
          { heading: "They speak for themselves", icon: "star", items: ["Colonies, companies and countries ask for loads of food, metal or fuel, a council or a dock. Each answer says what it does before you press it.", "Open Space and press Factions to see who is coming, and why."] },
          { heading: "Keep them happy", icon: "heart", items: ["Happy ones bring you more. Unhappy ones stop work for a season, and may say they will leave, always a year before.", "Somebody who governs a region of the galaxy for you wants to hear from you now and then. Forget them for years, and those they govern stand behind them.", "They never attack you, and those who left can be won back."] },
        ],
        button: "Meet them",
      },
      {
        theme: "spaceAge",
        scene: "galaxy",
        title: "The stars and the galaxy",
        lead: "Forty real stars stand round the Sun, and past them 480 regions. Settle one and your people fill it and turn it gold.",
        sections: [
          { heading: "The near stars", icon: "eye", items: ["Send a ship and be the first to know what its worlds are like. Send an Ark and its people found a colony there.", "With Star Gates, whole fleets step through on the day they leave."] },
          { heading: "Sights on the way", icon: "star", items: ["A huge black hole in the middle of the galaxy, and more to find among the stars.", "Asteroid fields you can fly into, and comets, Halley's among them on its real date.", "Planets that look nothing alike: deserts, salt flats, cracked ice, rivers of fire. Red giants, white dwarfs and pairs of stars, with clouds of gas between them."] },
          { heading: "Region by region", icon: "map", items: ["Your first region begins to fill once your people live at five other stars. Open the next from a colony of yours, or by a door.", "Five great places each have a prize for getting there. To hold it all is the work of many centuries."] },
          { heading: "Twelve great works", icon: "star", items: ["A ring round a star, a lighthouse no pirate dares come near, a library that finishes your research. There is only ever one of each, and you choose where it stands.", "They take years to build. You see each one on the galaxy and beside its star.", "A governor can build them for you, if you say so."] },
          { heading: "Say it and it's done", icon: "phone", items: ["Once the galaxy is open to you, your Advisor has a second chat for it. Say what you want done up there, in your own words."] },
        ],
        button: "Take all of it",
      },
      {
        theme: "spaceAge",
        scene: "vault",
        title: "The Vault on the Moon",
        lead: "In Rise to Power there is a Vault under the Moon, and nobody alive knows of it but you. What it holds is faster than light.",
        sections: [
          { heading: "Go yourself", icon: "map", items: ["Its place is marked on your Moon. A probe or a crew finds nothing there: only you do.", "You need a ship of your own that reaches the Moon."] },
          { heading: "Bring its ring", icon: "eye", items: ["The Vault Ring opens it, and Valeria's trail leads to that. Without it the door stays shut, and waits for you.", "The day you stand there with the ring, it opens by itself."] },
          { heading: "In a new game", icon: "star", items: ["Start a new game of Rise to Power, under Scenarios, to have it.", "Everywhere else, you work out faster than light in space research."] },
        ],
        button: "To the Moon",
      },
    ],
  },
  // runtime/polityIdentity.js withSameMap (docs/integration/space-age/speed.md).
  {
    id: "2026-12-long-skips-quicker",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Quicker skips",
      items: [
        "In a game with a lot in it, the game's own work on a long skip takes about a third of the time it did.",
        "The page no longer freezes for seconds at a time while a skip is written into the record.",
        "What happens in a skip is exactly the same as before.",
      ],
    }],
  },
  // GameUI/scene.jsx, GameUI/night/, runtime/circle.js, settingUp.js (docs/integration/bed-screen/).
  {
    id: "2026-12-one-screen-scenes",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "The scene screen, on one screen",
      items: [
        "It all stands in one place now: the picture clear on top, the story and what you do on the left, the bars and five tabs on the right: Now, Positions, Powers, Her and You.",
        "The story writes down how old people are as they come into it, so you are asked far less often. Anyone under 18 stays out, and where an age isn't clear you are still asked.",
        "When the chat comes to a scene it offers it under the reply, with who and how old they are. Press Start, or Change to pick everything yourself.",
        "One End scene. Whether you both agreed throughout is now a tick on the page of the night's counts.",
        "The Grip works by its setting, for both of you, and only the powers that do something in a scene are shown there.",
        "While Three Lives is set to one of your lives, that is who you are that night.",
        "Done and Start stay in view, however long the page above them is.",
        "On the page of the night's counts, every change is kept, however quickly you press Done.",
      ],
    }],
  },
  // runtime/smallScenes.js WIDE, SceneMaker/js/stage/covers.js `over` (docs/integration/bed-camera/).
  {
    id: "2026-12-pictures-in-bed",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Better pictures in bed",
      items: [
        "In bed, the picture shows the two of you: the camera is nearer, and the covers no longer fill half of it.",
        "Seven of the positions are seen from a better place, so that you see both faces.",
        "Hands, elbows and straps no longer come up through the covers.",
        "The black strip at the side of the wide pictures is gone.",
      ],
    }],
  },
  // SceneMaker/js/page/bring.js, move/glb.js, fit.js, own.js (docs/integration/own-moves/report.md).
  {
    id: "2026-12-your-own-moves",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Your own moves",
      items: [
        "In the scene editor, press Add a move, then Add one from a file, and pick a GLB with a move you made yourself.",
        "Tick the moves you want from it, name them, and watch each one on your own people before you keep it.",
        "They stay on a list of your own, for any scene, until you delete them. The files never leave your computer.",
        "Feet that stand stay where they are, and clothes and hair move along as always.",
        "One person does each move. In Meshy, download it as GLB with the Mixamo skeleton.",
      ],
    }],
  },
  // runtime/lust.js, nightCounts.js, GameUI/people/LustTab.jsx (docs/integration/lust/).
  {
    id: "2026-12-lust",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Lust",
      items: [
        "The log in People is now Lust: everyone you've been with, her name larger and redder the more she wants you.",
        "Every night she has with you makes her want you more. Press her name for her numbers, and to start a scene.",
        "Play a scene as the Warlord, the Architect or the Paragon and it helps you for a week, by up to 20% for each woman: armies and streets, winning people over, or fame and trust.",
        "When a scene ends you see what was counted, and can put it right before it's filed. If the game can't tell where you finished, it asks you.",
        "Each of them now has her own count of her orgasms and of how often you finished down her throat. You can put both right at the end of a night.",
        "How good it is for her is something you can talk about now: ask her by text, or see if she brings it up.",
        "The full table, the agreed nights, your lovers and your black card are folded at the bottom of the page.",
      ],
    }],
  },
  // runtime/net/, Game/Net/, PoliticalMap/netLayer.js and netMarks.js (docs/integration/the-net/).
  {
    id: "2026-12-the-net",
    kind: "major",
    date: "2026-12-26",
    banners: [
      {
        theme: "theNet",
        scene: "break",
        title: "The Net",
        subtitle: "A new map, of everything that runs on wires",
        lead: "Every country runs on six systems: cameras, phones, banks, power, news and the military. Now you can break into them and make them yours.",
        sections: [
          { heading: "The map", icon: "map", items: [
            "Press The Net, beside Political, Atlas and Space. Every country is a ring of six, and opens into its six systems when you go nearer.",
            "Gold is yours. Take all six and the whole country turns gold.",
            "Press Risk to see which countries are closest to catching you.",
          ] },
          { heading: "Your servers", icon: "gear", items: [
            "Build a data centre for £20m, in any town you like.",
            "It runs 50 servers. Every system you hold keeps one busy, and so does every one you're breaking into.",
          ] },
          { heading: "Your AIs", icon: "star", items: [
            "Put the AIs you've built to work on the Net. They keep their other jobs, and JAX is on it from the start.",
            "The stronger they are together, the faster you get in: from two months for an ordinary country's system down to a single day.",
            "Next to a country that's all yours, it takes half as long.",
          ] },
        ],
      },
      {
        theme: "theNet",
        scene: "uses",
        title: "What it's for",
        subtitle: "Control it, siphon it, or cause chaos",
        lead: "Do it on the country's card, tell your Advisor, or write it as an Action. The story knows what you hold in each country.",
        sections: [
          { heading: "Control", icon: "eye", items: [
            "See who a country's cameras see. Blank a city, and its police can't arrest you or break up your marches.",
            "Hear what its government will do next, and have its news take a side in a vote.",
            "Freeze a person or a company, turn a city's lights off, or keep half its army out of a war.",
          ] },
          { heading: "Siphon", icon: "coins", items: [
            "Its banks pay you every day, and the bigger the country, the more.",
            "Its cameras and phones bring you secrets. Use one on somebody in power and they owe you a favour, or sell it for £1m.",
            "Its power and news help your companies, and its army's designs speed up your research.",
          ] },
          { heading: "Chaos", icon: "flame", items: [
            "Start a run on its banks, put the whole country in the dark, or cut its army's units off from each other.",
            "The country gets worse by the day, and recovers once you stop.",
            "Do it with one system, or with all six at once.",
          ] },
        ],
      },
      {
        theme: "theNet",
        scene: "caught",
        title: "Don't get caught",
        subtitle: "Every country is listening for you",
        lead: "What you do in a country adds to its Notice, and each button shows how much. At 100, they've caught you.",
        sections: [
          { heading: "Notice", icon: "eye", items: [
            "It falls again every month, so take your time and they may never know.",
            "Chaos is the loudest thing you can do, and the big spy countries are better guarded.",
            "A country you lead never catches you.",
          ] },
          { heading: "Caught", icon: "flag", items: [
            "You have 14 days. Let one system go, go quiet there, or hold them off with ten servers.",
            "Do nothing and they take one system back.",
            "A time skip stops on the day it happens.",
          ] },
          { heading: "On your other maps", icon: "map", items: [
            "Political and Atlas have a small gold mark on each country you're in, with how many systems you hold.",
            "Solid gold means all six are yours. Red means they've caught you.",
          ] },
        ],
        button: "To the Net",
      },
    ],
  },
  {
    id: "2026-12-suppliers",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Suppliers",
      items: [
        "Your dealers' drugs now come from somebody. There are six suppliers in six countries, under Suppliers on the Underworld page.",
        "Make a deal and you keep £60 of every £100 your dealers take, not £50. A better deal makes it £70, and their business in your hands £80.",
        "Every drug has two of them, so an offer from one gets you better terms from the other.",
        "Once you've met them they're among your people: text them, ring them, start a scene, and see their town marked on the map.",
        "Viagra is on the black market too, and your dealers can sell it.",
        "Do it all from the page, by telling your Advisor, or as an Action.",
      ],
    }],
  },
  // One who leads a country founds its bodies of state (docs/integration/ai-text/README.md).
  {
    id: "2026-12-your-government",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Your government",
      items: [
        "Lead a country and its government is yours: found a council, courts or a treasury, by asking the Advisor, with an Action, or on the Power screen under The country.",
        "Out of office you can still read what each body did. It waits as it was until you lead that country again.",
      ],
    }],
  },
  // runtime/warsTold.js, runtime/hisPart.js, server/campaignMove.js (docs/integration/bugs-outside-space/group-7-war-rostra-shared.md)
  {
    id: "2026-12-your-army-abroad",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Your army abroad",
      items: [
        "A country your army takes has its own button in Power, and Your own army says how much of it you hold.",
        "An army that can't get anywhere says so, and what to do about it.",
        "With nobody free to send, you're told who is away and when the next are ready.",
        "A post on Rostra says how many people it really brought to your business.",
        "Undo works in a game somebody shared with you, and in one you moved over.",
        "Every unit in a war has a new badge, drawn for this game. Units you designed keep theirs, in its new drawing.",
      ],
    }],
  },
  // runtime/sceneGate.js markOf, runtime/marks.js (docs/integration/ages-and-marks/report.md)
  {
    id: "2026-12-adult-child-ageless",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Adult, Child or Ageless",
      items: [
        "Everybody's page says Adult, Child or Ageless, so you no longer have to find out dates of birth.",
        "JAX is Ageless: nobody asks how old he is any more.",
        "Get to know somebody and you learn their real age and birthday.",
      ],
    }],
  },
  // runtime/character.js businessOwner (docs/integration/bugs-outside-space/group-6-firms-children-emperor.md)
  {
    id: "2026-12-the-emperors-firms",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "The Emperor's own firms",
      items: [
        "Buy a firm or start a business as The Emperor and his bank pays, and it's his. If he's short, you can pay with your own money instead.",
        "What a business spends on new locations has a line of its own, so you can see how it's really doing.",
        "A business that's full is no longer called shrinking.",
        "You can change your baby's name in the first year.",
        "After a long skip, your Fortune says since when it went up or down.",
      ],
    }],
  },
  // runtime/mapReadiness.js, settledRows.js, server/restorePoints.js (docs/integration/speed/whole-game.md).
  {
    id: "2026-12-faster-game",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "A faster game",
      items: [
        "Your game opens in a few seconds, however long you have been playing it.",
        "Skipping time takes the game about half as long. The time your AI takes to answer is its own.",
        "The Power page answers at once, also in a long game.",
        "Nothing plays or looks any different.",
      ],
    }],
  },
  // server/ourCommunity.js (docs/integration/our-community/)
  {
    id: "2026-12-our-community",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Our own Community page",
      items: [
        "The Community page now shows our own scenarios, starting with Fate: Rise to Power 1.2. It knows the copy that comes with the game, so just press Play.",
        "Its links lead to our own GitHub. The Discord and Reddit buttons are gone.",
        "Report a Bug, in the menu under Help, opens a report on our own GitHub with your version, scenario and screen already filled in.",
        "\"Check for updates\" tells you when it could not reach the internet, and a new version is no longer missed when the game opens.",
        "A scenario you downloaded before stays yours to play.",
      ],
    }],
  },
  // docs/integration/bugs-outside-space/ (group 4)
  {
    id: "2026-12-said-plainly",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Said plainly",
      items: [
        "When the AI gives an answer the game can't use, it says so in plain words, and that nothing was changed.",
        "The Timeline shows more skips at once, and says which vote stops a longer one.",
        "What your research costs is in what goes out each year, and a business in debt no longer counts the same unpaid bill as a new loss every week.",
        "A buyer's offer on Deals takes you to where you can say yes.",
        "Your summary after a skip says what you sold or bought just before it, and how the votes you stood in went.",
        "Each technology says what it does itself.",
      ],
    }],
  },
  // docs/integration/bugs-outside-space/
  {
    id: "2026-12-better-first-week",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "A better first week",
      items: [
        "A new game opens on its start form, and the Advisor's button shows a 1 until you've sent it.",
        "A session you plan yourself trains you, and somebody you go and see has been met.",
        "People you haven't met are offered as that, and your own birthday is in your calendar.",
        "Pay cash in at your bank.",
        "Become… lists your identities to pick from, and every borough has its name on the turf map.",
        "An election has one count: the House, the night and the map of regions say the same, and Britain in 2017 gives the real seats.",
      ],
    }],
  },
  // docs/integration/bugs-outside-space/
  {
    id: "2026-12-kept-as-you-said",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Kept as you said it",
      items: [
        "Tell your Advisor a sum the way you would say it: £1,500 a month, £1.2 million, £120,000 a year. It is kept as you said it, and a rent is paid every month.",
        "Say tomorrow, next Tuesday, in two weeks or in March, and that is the day. Move a plan and it moves.",
        "When a reply saves something, it tells you what. If something can't be saved, it says so and why, instead of leaving it out quietly.",
        "Selling part of a company sells just that part. A company you're still setting up counts for nothing until it opens.",
        "Sign a deal in an Action and it pays what you wrote. A car you buy in one is paid for once.",
        "Money you move to one of your identities shows in your bank, and in your month.",
      ],
    }],
  },
  // docs/integration/bug-groups/
  {
    id: "2026-12-small-things-of-yours",
    kind: "minor",
    date: "2026-12-27",
    banners: [{
      title: "Your power, posts and money, put right",
      items: [
        "Power counts your own people who hold office: a senator, a member of parliament or a Chancellor who is yours.",
        "Britain leaves the European Union on 31 January 2020 if Leave won the vote.",
        "Your seats, offices and paid posts stand on your page, and a seat in the House of Commons or in Congress pays what it really paid that year.",
        "Your month says what your other identities took in, on a line of their own.",
        "The same training put in your week twice for one morning counts once.",
      ],
    }],
  },
  // runtime/recordChanges.js, Map/vnext/polityGeometry.js (docs/integration/undo/undo.md).
  {
    id: "2026-12-undo-everything",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Undo puts everything back",
      items: [
        "Undo a gift or money you sent, and it goes from your texts too, with the answer to it.",
        "Undo the thing that had you meet somebody, and you haven't met them.",
        "Undo a satellite, and its rocket is off the map.",
        "Undo a new leader, and their country's numbers go back to what they were.",
        "A new game as France, the United States or Denmark opens on the country itself, not on one of its far islands.",
        "Close the game while somebody is answering your text, your group chat or your private message on Rostra, or thanking you for a gift, and a Retry button asks them again.",
      ],
    }],
  },
  // SceneMaker/js/people/nape.js `collarDown`, drape.js `middles` (docs/integration/looks-130/faults.md).
  {
    id: "2026-12-collars-and-plaits",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Collars, coats and plaits that sit right",
      items: [
        "Plaits stay thick and whole when she looks to the side, instead of folding in at the throat.",
        "The collars of shirts, polos and pyjama tops lie on the shoulders, with no gap under the edge.",
        "In a hug, tops and dresses stay whole at the back under the hand that holds her.",
        "The back of a man's long coat no longer shows a ragged edge when he sits down.",
        "Long hair lies over hoods, roll necks and shirt collars instead of going through them, also when they turn their head. The dark patches in long hair on the whole heads are gone.",
        "Long and shoulder-length hair falls softly over the shoulder, instead of bending in a hard step.",
        "Sitting at the end of the sofa in a skirt, a dress or a dressing gown, you no longer see the cushion through them.",
        "Sitting down in a long coat or a dressing gown over a dress, the cloth lies neatly over the lap and the seat, and a hand no longer tears the hem of a skirt.",
        "A man's vest fits round the arms when he lifts them, and legs are whole under a wide skirt seen from below.",
        "In Firefox, the scene editor no longer stops and starts for several seconds after it opens.",
      ],
    }],
  },
  // SceneMaker/js/people/expressions.js, move/play.js, move/ready.js (docs/integration/small-scene-faults/report.md); page/page.js, folk.js, stage/stage.js (docs/integration/editor-small-faults/report.md).
  {
    id: "2026-12-tidier-scenes",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Tidier scenes",
      items: [
        "Open mouths and smiles look right close up: the inside of the mouth is dark, the back teeth keep their shape, and nothing pokes through under the chin.",
        "When two people walk close together to somewhere new, they draw apart a little on the way, so their legs hardly touch.",
        "On the sofa in Talk, her far arm is whole. It used to sink into the cushions at the elbow.",
        "Save somebody in Edit how they look and their face becomes their small picture everywhere their letters stood. A photo you have put on them stays.",
        "In the scene editor, Surprise me keeps the view you chose, and People shows the whole person, hat and all.",
        "A scene you leave unfinished shows a picture of it in Your scenes.",
        "Going close in the scene editor, you no longer end up inside an armchair or the sofa.",
        "On Edit of a person's page, choose their height, build, eyes, hair and hair colour, and they look like that in 3D until you save a look of your own for them.",
        "Describe her, or him, in Edit how they look opens with what their card says. Press Generate, or change it first.",
      ],
    }],
  },
  // docs/integration/heads/add-a-head.md: every new head of his gets its line here until this one has reached players.
  {
    id: "2026-12-more-heads",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "More whole heads",
      items: [
        "Everybody has one of the new heads now, women and men: you, the people you know, everybody in your scenes, and the portraits. The same name always has the same face, and it goes by their country, their age and what you chose on their card. The older faces are gone. Anybody you saved with one opens with the new head nearest to it.",
        "Heads, arms and hands have the size they have on real people, short or tall, and people stand straighter with their arms at their sides.",
        "Hands have clean fingertips and nails and longer fingers, and hang loosely when they rest.",
        "Dresses and tops with thin straps lie on her, at the neckline and over the shoulders, whatever her height and shape.",
        "Coats, jackets and shirts sit properly on people who sit down, whatever their size.",
        "Scenes you saved can be opened from People, under Make a scene.",
        "Hugs, a kiss on the cheek, sitting with a knee up on the sofa and kneeling down in front of it look right.",
        "Somebody who sits on a lap is held, and the two look at each other.",
        "Shorts have proper legs, whichever way somebody sits.",
        "Legs no longer go through the sofa, and arms no longer go through each other at the end of a hug or a kiss.",
        "A night that ends at a kiss ends on the two of you, not on an empty bed.",
        "Box braids hang as separate braids, in front of the shoulders and behind them.",
        "Half-up hair and long waves fall smoothly over the collarbone.",
        "No more thin dark lines along the folds of long trousers.",
        "Skirts, coats and trousers lie on the seat when somebody sits, instead of sinking into it.",
        "Trousers sit properly on heavier people, a tucked-in shirt stays tucked in, and jeans, the mini skirt and leggings are more finely made.",
        "Poses fit the new bodies: a kiss on the hand, an arm round somebody, a hand under the chin, a head on a shoulder, and sitting close on the sofa. Hands that hang stay clear of the thighs.",
        "No more white specks on hands in close-ups.",
        "In the scene editor, Face has a button of its own beside Body: the heads at the top, then mixing, then the eyes, brows, nose, mouth, cheeks and jaw, all on one page. Press somebody's head and Change the face takes you there too.",
        "The first whole heads for a man: Owen, 25, with light stubble, Callum, 35, Marcus, 30, Arjun, 40, Mateo, 28, Kenji, 30, and Walter, in his sixties, with a short grey beard. They are in the look editor, under Face.",
        "Men can have a beard on every whole head: stubble, a short one or a full one, with the Beard slider under Hair and skin or from Body and looks. It has the colour of their hair, thins out softly on the cheek, runs into the sideburns, and goes along when they talk and smile. About one new man in three has one from the start. Walter keeps his own.",
        "Men no longer all look related: noses, jaws, brows, eyes, hair, skin and the build of the face differ from one to the next, and a very thick neck has no edge under the jaw.",
        "New people with fair or red hair have brows that go with it, women too. A Brows slider beside the eyes sets it on every whole head: as they were made, or the colour of the hair.",
        "Necklaces lie on the neck all the way round, and a cross, a locket or a pendant hangs over the top instead of going under it.",
        "The small pictures of hair, clothes, hats and jewellery in the scene editor show the new heads and bodies.",
        "Seraphina, Valeria and Sophie Sterling have looks of their own: a face, hair, a coat and make-up made for each of them.",
        "Twenty-six more for a woman. Astrid, Clara, Daria, Emma, Freya, Hanna, Jade, Nora, Sienna, Tessa and Vera are white, and so are Rowan, with ginger brows and freckles, and Vivian, in her fifties.",
        "Mina, Mali and Naomi are East or South-East Asian, Anika and Leila South Asian, Dalia and Yasmin Middle Eastern, Miriam Jewish, Elena and Camila Latina, and Imani, Nia and Estelle Black. Naomi and Estelle are about 50.",
        "All of them have a shaved head and wear every hairstyle.",
        "Hats can be worn with every whole head now, Hazel and Sophie too: the cap, the beanie, the wide-brimmed hat, the flat cap and the fedora.",
        "Mix their features: under Face, choose whose eyes, nose, mouth and jaw a woman's or a man's whole head gets. Walter's beard goes on whole. All her own again, or all his, takes it back.",
        "Make-up works on every whole head: the Make-up slider under Hair and skin paints lips, eyes and cheeks. It goes along when they blink and smile, and on a mixed face too.",
        "Surprise me now makes a new woman or man out of the whole heads: one's face with another's eyes, nose, mouth or jaw, and other hair and skin. Press it again for another.",
        "Glasses sit where they should on every face, men's and women's: on the nose, close to the eyes and over the ears. Sunglasses are dark on the whole heads now, and clear glass is clear.",
        "Roll necks end below the chin on women with a whole head.",
        "Two people with whole heads look at each other now: when they talk or stand close their eyes meet, go to the other's lips, and glance away for a moment.",
        "Hair looks more like hair: buzz cuts and fades are full, hairlines are soft, fair and grey hair has fine strands, and none goes missing over bare shoulders.",
        "Clothes fit fuller bodies better: skirts, dresses and loose tops hang straight down from a belly, shorts stay whole when somebody sits, and belts, lapels and pockets lie on the cloth.",
        "Mouths open now on every whole head, mixed faces too: they talk, laugh and kiss with their lips apart, and their eyes narrow a little in a laugh.",
        "Patterns on the skin, such as freckles, spots, stripes and scales, run on over the neck and the face of a whole head now, instead of stopping at the neck.",
        "The scene editor stays quick however long you use it, and Surprise me brings somebody new in about half the time.",
        "On a phone, the scene editor's messages stand lower, so they no longer cover the face of whoever you are making.",
      ],
    }],
  },
  // SceneMaker/js/people/nape.js (docs/integration/looks-130/necks.md).
  {
    id: "2026-12-better-necks",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Better necks, and clothes that lie on the shoulders",
      items: [
        "Everybody's neck slopes into the shoulders now, men's and women's, instead of standing up straight out of them.",
        "Women's necks are a little shorter and fuller, and everybody is as tall as before. That goes for the people you've saved too.",
        "Dark skin no longer has pale smears on the throat.",
        "Tops and dresses lie on the shoulders beside the neck, with no dark gap under the edge.",
        "The skin beside the neck and over the shoulder stays smooth when somebody lifts an arm or hugs, necklines lie close, and a lamp no longer draws a bright line down the side of the throat.",
        "A third whole head for a woman: Amara. She is in the look editor, under Body, Face, Whose head.",
      ],
    }],
  },
  // SceneMaker/js/people/pillow.js (docs/integration/looks-130/trial-pillow.md).
  {
    id: "2026-12-hair-in-bed",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Long hair that lies down with her",
      items: [
        "When she lies on her back, long hair comes down beside her head and lies there, instead of standing up over her chest.",
        "Braids come down too, each in one piece, and it all stays down when she turns her head to whoever lies beside her.",
        "It does so on the bed, the sofa and the floor. When she sits up, it hangs as before.",
      ],
    }],
  },
  // regions/told.js, bodyScreen.js `takeWithHim`, companyDesk.js `startsOn`.
  {
    id: "2026-12-three-small-things",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Three small things",
      items: [
        "While you lead a country, your Advisor and the story know what is happening in its regions, wherever you live.",
        "Take with you now puts a thing in the bag you have on, if you're wearing one.",
        "Start a business opens on something you can afford.",
      ],
    }],
  },
  // GameUI/makerReady.js, SceneMaker/js/page/seats.js, SceneMaker/js/move/face.js (docs/integration/three-scene-fixes).
  {
    id: "2026-12-scenes-sit-and-kiss",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Scenes: a seat, a kiss, and less waiting",
      items: [
        "Sitting takes the nearest free seat in the room, not the floor beside it, and getting up puts them in front of it.",
        "In a kiss with Sophie or Hazel, both mouths stay shut, however long it is.",
        "The editor opens sooner once you've used it: it gets ready while you play, whenever you leave the mouse and keys alone for a moment.",
      ],
    }],
  },
  // SceneMaker/js/people/figure.js (rests), tools/scene-maker-clothes (docs/integration/looks-130/loose-clothes.md).
  {
    id: "2026-12-loose-tshirt",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Clothes that hang like clothes",
      items: [
        "Her tops, skirt and dresses hang like real cloth now, with real folds: from her vest, blouse and hoodie to her long dress and jumpsuit. So do his T-shirt, vest, polo, shirts, jumper and hoodie, and the pyjamas and robes of both.",
        "When somebody sits down, their top lies across their lap, over whatever they wear below.",
        "A loose top stays neat under a jacket, and tucks in to a skirt or trousers.",
        "With her arms folded, you no longer see where her arm ends inside the sleeve.",
      ],
    }],
  },
  // How people look (job 130): SceneMaker/js/people/hands.js (docs/integration/looks-130).
  {
    id: "2026-12-finer-hands",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Finer hands, hairlines and necks",
      items: [
        "Every woman's hands are finer now, Hazel's and Sophie's too: round fingertips, real nails, slimmer fingers and palms.",
        "Men's hands are finer too: as broad as they were, with round fingertips and squarer nails.",
        "The nails have a shine and a pale edge of their own, on light skin and on dark.",
        "Every pose and every hold is as it was, and so is everybody you've saved.",
        "Tied-up hair has a soft hairline now, on Hazel and every other woman: fine short hairs run into the skin where there was a hard edge.",
        "Women have collarbones and a real neck now, where there was a flat sheet of skin.",
      ],
    }],
  },
  // SceneMaker/js/page/tools.js (docs/integration/editor-130/hair-and-skin.md), GameUI/scene.jsx (the-editor-130/in-sight.md), you/BodyAndLooks.jsx.
  {
    id: "2026-12-editor-in-sight",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "The editor and your scenes, easier to use",
      items: [
        "Your own page shows your face once you've saved how you look in the editor, and Edit how you look is under Body and looks too.",
        "Till you've made yourself in the editor, you start as Body and looks says, in the editor and in scenes. What it doesn't say is made up.",
        "Hair, skin, eyes, beard and make-up have a place of their own in the editor: Hair, skin, right beside Body.",
        "Clothes shows more of them at once, with nothing else in between.",
        "In a scene on a computer, the story and the line you write in are both in sight, without scrolling.",
        "The buttons that end or leave a scene say what each one does.",
        "If the story doesn't come back whole, the scene says so in plain words, and you can try again.",
      ],
    }],
  },
  // The editor gone through, button by button (job 130): GameUI/sceneStage.jsx, scene.jsx, useEscape.js, SceneMaker/js/page.
  {
    id: "2026-12-editor-tidied",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "The editor, put right",
      items: [
        "Escape in the editor no longer throws away what you've changed and shuts the page behind it.",
        "Before a scene, Escape takes you back to the page you came from.",
        "When you leave without saving how you look, the question is about you.",
        "On a phone, scrolling past a slider no longer moves it.",
        "Side shows their side and Back their back, the panel has all the room there is, and closing it leaves them standing.",
        "A scene that never got its first line can be begun again after you close the game.",
        "Cancel a scene with somebody you'd only just typed in, and she isn't left behind under People.",
      ],
    }],
  },
  // SceneMaker/js/parts/pieces.js, SceneMaker/js/page/tools.js (docs/integration/heads).
  {
    id: "2026-12-heads-mended",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Whole heads, put right",
      items: [
        "With Hazel or Sophie on, Head under Extras, Body parts takes off or copies that very head. Before, it was a different one.",
        "Anything coloured Like the hair, such as cat ears, matches Sophie's own hair now.",
        "No more black hair on Hazel's throat with Shoulder length, or at the back of the neck with the Pixie cut.",
        "Whose head is ready for many more heads: they get a box of their own to scroll through, with the face sliders right below.",
        "Hazel and Sophie really shut their eyes in a kiss or an embrace.",
        "No more line across the throat where a whole head meets the body, and a dark skin is the same on face and body.",
        "No more line down the middle of Sophie's lips and chin when the light comes from one side.",
      ],
    }],
  },
  // runtime/theWeb.js, webWorks.js, webTold.js, policeDoor.js, GameUI/web/ (docs/integration/the-architect).
  {
    id: "2026-12-architects-web",
    kind: "major",
    date: "2026-12-26",
    banners: [{
      theme: "architectsWeb",
      title: "The Architect's web",
      subtitle: "You find her, you win her, and she opens a door",
      lead: "Your web is on the Architect's page, under Your three lives. It's empty till you put somebody on it, and it can grow as far as you like.",
      sections: [
        { heading: "You say what she is", icon: "people", items: [
          "Put any grown woman you know on your web, from the Architect's page or from her own.",
          "Say what she is to you: police, politics, media and seven more, or a class of your own. Then how high, and where.",
          "You can change it any day. The game never does it for you.",
        ] },
        { heading: "You win her yourself", icon: "heart", items: [
          "Text her, call her, take her out, give her something, or be where she is.",
          "How it went is hers to say, once a day. A time skip never moves it.",
          "Write down what you find out about her. It's what makes the right words land.",
        ] },
        { heading: "Then she works for you", icon: "star", items: [
          "She opens her door, introduces you to somebody, there or in another country, goes for the level above, or watches.",
          "Going for the level above takes her a season. Each other door you have open there makes it a month sooner, but it's never less than a month.",
          "With three of them in a region, one can speak for the others.",
          "On the map, press Your web to see how many doors are open to you, and where.",
        ] },
        { heading: "What each door does", icon: "eye", items: [
          "Police: you're warned before a march is broken up. Higher up, you're out the same day, or never arrested at all.",
          "Politics, media, fame and the law: more votes, a fairer press, bigger parties, and seized things handed back.",
          "Money, business, crime, an army and science: better loans, more sales, cheaper boroughs, faster research.",
          "A woman of yours in an army makes all of yours cheaper to keep: 10%, 20% or 30% less, by how high she is.",
          "Her page says what she did for you this month.",
          "Once a month you can ask one for something at once: a warrant gone, a story printed, a contract, a loan, a push in a vote, or a shipment.",
        ] },
        { heading: "At home, and from behind", icon: "moon", items: [
          "Tell your wife or a girlfriend about your web. How she takes it is hers, and once she's on board she covers for you, brings friends or comes along.",
          "Help up somebody who is nobody special, into any class, or let her run something of yours.",
          "With politics and five more doors open all over a country, take it from behind. Somebody else leads it in name, and nobody knows.",
        ] },
        { heading: "The House", icon: "flag", items: [
          "Give a woman of yours in politics a seat. She votes as you ask, always, and brings friends.",
          "Any of them can bring a law, or a government's fall. It's voted on two weeks later, and what passes is law.",
          "Where nobody votes, it's who is listened to that counts. Win enough of either, and it's yours.",
        ] },
        { heading: "The European Union", icon: "map", items: [
          "A woman of yours can sit in its Parliament, and a country you've won votes as you ask at Europe's table.",
          "Bring a law for every member, money for a country of yours, sanctions, a new member, or who leads the Commission.",
          "Win the table and the Parliament, and all of Europe is yours: no member arrests you, puts sanctions on you, or helps another against you.",
        ] },
      ],
      button: "Begin the web",
    }],
  },
  // The original's fixes of 21 December and 26 November that ours needed too (docs/integration/from-the-original).
  {
    id: "2026-12-from-the-original",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Fixes other players found",
      items: [
        "Nothing one project can do stops your time skips any more: not one that has spent tens of billions, not one begun a second time, not one whose land can't be given.",
        "Play it out works as soon as an event is offered, even while the rest of the time skip is still being shown.",
        "A building made in a time skip stays on the map. One badly written detail used to take it away again.",
        "When your Advisor writes orders out as a plain list, they have their buttons. What an AI only thought to itself is never shown as its answer.",
        "A renamed country keeps its seats, its standing and what others think of it. A group that is beaten is gone everywhere.",
        "A country at war with the enemy of its sworn ally is in that same war. A project whose country has no known economy goes on instead of standing still.",
      ],
    }],
  },
  // "yes to both of those" (HazePURPLEx, 2026-12-26). As the original game did on 10 December: the question, its switch, what loaded them, the server's own switch.
  {
    id: "2026-12-no-visit-counters",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "No more visit counters",
      items: [
        "The game no longer counts visits. Google Analytics and Umami are gone from it and from its guide pages.",
        "It doesn't ask you about it any more, and the switch for it is gone from Settings, General, Privacy.",
        "The desktop and Android apps no longer download a file to count installs, and the Windows installer doesn't ask about it.",
        "The privacy policy says so too.",
      ],
    }],
  },
  // runtime/regions/real.js (LIST) and each country's file, moved.js (docs/integration/real-regions).
  {
    id: "2026-12-real-regions-europe",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Real regions in thirty-one countries of Europe",
      items: [
        "Italy, Spain, Poland, Ukraine, Romania, the Netherlands, Belgium, the Czech Republic, Greece, Portugal, Sweden, Norway, Hungary, Belarus, Austria, Switzerland, Serbia, Bulgaria, Denmark, Finland, Slovakia, Ireland, Croatia, Lithuania, Latvia, Estonia, Slovenia, Macedonia, Albania, Moldova and Bosnia and Herzegovina are cut into their real regions now, with their own borders: Tuscany, Catalonia, Silesia, Lviv Oblast, Crete, Lapland, County Cork, Tyrol.",
        "Press a region to see how many people live there, how many are out of work and what is made there per person. The figures are the real ones from around the start of 2016.",
        "No land changes hands. A game you've already begun keeps what happened in the old regions, shared out over the new ones.",
        "With Reduce motion on, the map no longer blinks as it goes to a place.",
      ],
    }],
  },
  // SceneMaker/js/people/heads.js, SceneMaker/js/page/heads.js (docs/integration/heads).
  {
    id: "2026-12-hazel",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Hazel, and sliders for the whole heads",
      items: [
        "In the look editor, under Body, Face, Whose head, there is a second whole head for a woman: Hazel.",
        "She wears any of the game's hairstyles, in any colour, with streaks if you like. You'll find them under Clothes, Hair, as always.",
        "The face sliders work on whole heads now: eyes, nose, mouth, cheeks, jaw and chin. So one head can be many different women.",
        "Eye colour can be changed on Hazel and Sophie, and skin colour on Hazel. Her own is always there to go back to.",
        "What you set on a head stays with that head. Press Our own and that face is just as you left it.",
        "Sophie still has her own hair and skin colour. Nobody changes unless you change them.",
      ],
    }],
  },
  // SceneMaker/js/people/heads.js, SceneMaker/js/page/heads.js (docs/integration/heads).
  {
    id: "2026-12-whole-heads",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "A whole head for her: Sophie",
      items: [
        "When you edit how a woman looks, open Body, then Face. Under Whose head you can choose Our own or Sophie.",
        "Press Sophie and that head goes on the body you've made, hair and all. Save her, and she has it in every scene.",
        "The head blinks and smiles. Its mouth stays closed when she talks.",
        "Hair, skin colour, eyes, make-up and hats can't be changed with this head on, so they're hidden. Press Our own and all you had set is back.",
        "Nobody changes unless you pick it.",
      ],
    }],
  },
  // PoliticalMap/, Map/MapScene.jsx, runtime/ownedOnMap.js, runtime/regions/his/hisPlaces.js (docs/integration/one-map).
  {
    id: "2026-12-one-map",
    kind: "major",
    date: "2026-12-26",
    banners: [{
      theme: "oneMap",
      title: "One map",
      subtitle: "Political on top, the Atlas underneath",
      lead: "The Atlas isn't a map of its own any more. It's the ground under the Political one, and one press turns it on or off.",
      sections: [
        { heading: "The same map, two looks", icon: "map", items: [
          "Press Atlas and the sea, the hills and the streets come in under your map. Press Political and they go. You stay exactly where you are.",
          "Countries, names, towns and wars are the same on both, in English.",
          "Both go from the whole world down to a single street.",
        ] },
        { heading: "Where you are strong", icon: "flag", items: [
          "A gold edge runs round every place you have a hold on: thin for a foothold, thicker where you're known, thick for a stronghold.",
          "Where you have nothing, nothing is drawn.",
        ] },
        { heading: "What you own", icon: "star", items: [
          "Look at a country and each region has one small label with what you have there. Go nearer and each thing stands on its own spot, with its own icon.",
          "Press a home, a car or a business and it opens.",
          "Press Yours for a list of what isn't on the map yet, and put it there with a press, on either look.",
        ] },
        { heading: "Quicker, and flat", icon: "gear", items: [
          "Games open much sooner, and the Atlas moves more easily.",
          "The Atlas lies flat with north at the top, so it no longer turns or tilts. The round Earth is still in Space.",
        ] },
      ],
      button: "To the map",
    }],
  },
  // power/PoliticiansTab.jsx, runtime/inPower/born.js (docs/integration/look-in-power); GameUI/editLook.jsx, SceneMaker/js/page/portrait.js (docs/integration/portraits).
  {
    id: "2026-12-portraits",
    kind: "minor",
    date: "2026-12-26",
    banners: [{
      title: "Give politicians a face",
      items: [
        "Edit how they look is on the page of every made-up politician in Power, whether you've met them or not. What you save is kept.",
        "Every real politician on your list in Power has \"Edit their portrait\" on their page, whether or not you've met them. Give them a face, hair, skin and everyday clothes.",
        "The portrait is their face everywhere in your game. Add a photo instead and that's shown.",
        "They can't be put in a scene in the scene maker, or saved as one of your people there. That's written on the Rules & AI page too.",
      ],
    }],
  },
  // runtime/sceneRules.js.
  {
    id: "2026-12-advisor-reads-your-rules",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Your Advisor reads your rules",
      items: [
        "Your \"Rules for intimacy scenes\" go to your Advisor too, with every message. Only the scene screen was given them.",
        "What always holds in a scene is written out for the AI one rule at a time, so that smaller ones keep to it as well: adults only, no family, no real people, no robots, and a no is kept to.",
      ],
    }],
  },
  // runtime/circle.js, runtime/skipNights.js, runtime/belongings.js staysWhenUsed; runtime/yourStats.js, runtime/schedule.js (docs/integration/play-70).
  // The faces: SceneMaker people/family/best.js, stage.js (docs/integration/three-made-again).
  {
    id: "2026-12-more-by-itself",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Your story moves more by itself",
      items: [
        "Everybody new your events name in a time skip gets a card. Before, it stopped at three.",
        "A first night with somebody can happen in a time skip now, and it's counted. Before, it had to wait for a scene.",
        "Using your car, your home or your clothes no longer takes them away for good. Only what's used up goes, like a drink or one of a stack.",
        "Whoever you meet in a time skip is with the people you know, and you can text them. They stood under Haven't met.",
        "The line under each of your stats counts one month. It counted two, and on your first day it counted how you began.",
        "A routine that only says Fitness, with no number, builds it now. It was kept and did nothing.",
        "Opened for a man, or for yourself, \"Edit how they look\" starts with him. His clothes, hair and body didn't change before, as it was dressing a woman who wasn't there.",
      ],
    }, {
      title: "New faces for Seraphina, Valeria and Sophie",
      items: [
        "Seraphina, Valeria and Sophie have new faces of their own, shaped from scans of real people, and hair to go with them.",
        "Faces seen close look better: no longer stretched, softly lit from one side, with the room dark behind them.",
      ],
    }],
  },
  // DesignerRulesAIWorkspace.jsx, runtime/sceneRules.js.
  {
    id: "2026-12-rules-in-the-open",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Your rules, out in the open",
      items: [
        "Under Rules & AI, \"Rules for the editor\" and \"Rules for intimacy scenes\" are two boxes of your own. Change or delete any line, and see exactly what your AI is sent.",
        "What always holds in a scene is written on the same page.",
        "Being drunk or high no longer stops a scene in the game itself. In Roboticist 6.7 and Rise to Power it's a line in your box, yours to delete.",
        "\"Edit how they look\" works for your grown-up family too, and for real politicians on your cards.",
      ],
    }],
  },
  // runtime/yourStats.js, growing.js, growingLife.js, YourBars.jsx (docs/integration/your-stats/README.md).
  {
    id: "2026-12-ten-bars",
    kind: "major",
    date: "2026-12-25",
    banners: [{
      theme: "wallChart",
      title: "Ten bars that count",
      subtitle: "What you do makes you who you are",
      lead: "In a new Rise to Power your stats are ten bars, and every point of each does something for you. They rise by themselves, from what you do. A low one never stops you.",
      sections: [
        {
          heading: "Each does something",
          icon: "star",
          items: [
            "Fitness counts in a street fight, Trust makes loans cheaper, Connections brings bigger offers, Influence makes what you do in a vote count for more. Your screen says what each does for you now.",
            "Each has five levels. The fifth gives something extra: a fight over in a day, a manager who costs nothing, gangs that offer to stand with you.",
            "Your three lives and your power control count in the same way. The women of those lives help you once they are yours: men for a fight, better terms, more people behind you.",
          ],
        },
        {
          heading: "They rise by themselves",
          icon: "flag",
          items: [
            "The gym, a course, a deal signed, a borough taken, a push in a vote, somebody met: each raises its bar on the day, and says why.",
            "At a steady go of it a bar takes about six months from nothing to the top. A power that trains you faster makes it quicker still.",
            "Paid bills, time with family and days away put you on form, and then everything builds you faster.",
            "Leave one alone for five weeks, with nothing of yours behind it, and it eases down a little. Never below where you began.",
          ],
        },
        {
          heading: "Where you see it",
          icon: "book",
          items: [
            "Open You: the bars, their levels and what moved each this month. Press one for its levels and what builds it.",
            "After a time skip, Your month lists every rise with its reason, and a new level is news.",
            "Your Advisor plays to your best ones, and says what would bring up one that's in your way. Tell it something no record shows, like a speech that landed, and that counts too.",
            "To have them, import Rise to Power 1.2 and start a new game. Games you have already begun keep the stats they had.",
          ],
        },
      ],
    }],
  },
  // runtime/hisPart.js, powerEffects.js, mayOffer.js (docs/integration/his-own-army).
  {
    id: "2026-12-rules-out",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Rules that weren't yours are out",
      items: [
        "You can order your army into a country with nuclear weapons now. Before, only an Action sent it there.",
        "A power's effect counts for as much as you write on it. Before, it stopped at ten times.",
        "Anybody you know who is 18 or over can be offered a drink, a smoke or a drug, a real politician too. They can still say no.",
      ],
    }],
  },
  // Game/GameUI/companyAccount.jsx, runtime/races.js partyText, YourWeek.jsx (docs/integration/stands).
  {
    id: "2026-12-books-agree",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Your company's books agree",
      items: [
        "The month on a company's page and the one in its books are the same sum now, with your own part in it.",
        "A party of yours whose name begins with The is called by its name: \"Leader of The Dawn Party\".",
        "A company's books say \"you\" where they mean you, and Your week says 1 client, not 1 clients.",
      ],
    }],
  },
  // wornPanel.jsx, things.css, useCarry.js, HisFigure.jsx, runtime/bodyScreen.js (docs/integration/inventory/screen.md).
  {
    id: "2026-12-on-your-body",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Everything on your body",
      items: [
        "Your Things page shows you with a place for everything: head to feet, both hands, both wrists, pockets, a holster and every bag you have with you.",
        "In the middle is you, dressed in what you have on. Under Change you say what a thing looks like, where it goes, and whether it's hidden.",
        "Press a place to see what's in it and what could be, or drag a thing from one place to another. On a phone, hold it for a moment first.",
        "Have a glass, smoke one or share it with a friend, straight from the page. At the top it says how clear-headed you are.",
        "The Shop sells hats, gloves, belts, a holdall, a holster, drink and tobacco. What you buy knows where it goes and how it looks on you.",
        "At the bottom you read exactly what your Advisor is told of what you have on you.",
      ],
    }],
  },
  // updateNotices.js, phoneMoney.jsx TakeCash, runtime/phoneLife.js takeOutCash, character.js withThingsAlong.
  {
    id: "2026-12-cash-button",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Cash, and moving home",
      items: [
        "A new player gets no old update notices before the first screen. Press the logo on the menu to read them all.",
        "Take cash out of the bank yourself: there is a button in the Bank, and one on the black market.",
        "Give up a home and what you kept there comes with you, instead of staying in the old room.",
      ],
    }],
  },
  // AI/requestBudget.js noteAfterJump, runtime/firmSays.js, nativeEvents/state.js dayPast, phoneMoney.jsx (docs/integration/left-over).
  {
    id: "2026-12-counted",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "What it really takes",
      items: [
        "Under the skip buttons it says how many AI requests the last skip sent, counted as they went. It used to say 1 when three were sent.",
        "A new business says when it will pay its way by how it's really growing: about 4 months for a café, not 8.",
        "The reminder of a date you remember goes by itself once that day is past.",
        "Something you do in the chat before reading the last events shows the day it was done, the same as in your records.",
        "Your bank lists only your own bank's money, not £0 lines for what one of your other identities paid.",
      ],
    }],
  },
  // runtime/taking.js, drugs.js, belongings.js, character.js (docs/integration/inventory/taking.md).
  {
    id: "2026-12-drink-and-smoke",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "A drink, a smoke, and where you keep things",
      items: [
        "Tell your Advisor you have a glass of your whisky and one glass goes, not the bottle. Cigarettes go one at a time too.",
        "Three drinks in a day make you tipsy, five drunk, eight very drunk. Drinks in a pub count. It wears off over a few hours, and a new day clears it.",
        "What you take from the black market works through your Advisor as it does from your phone. A second one the same day and you're very high.",
        "Share it: tell your Advisor who has a glass with you, or offer it by text. They may say no, and nobody under 18 is ever offered any.",
        "The day after eight drinks or more you look and sound it, and people may tease you. Switch it off in the settings of your You screen.",
        "Whoever you talk to can tell. It never changes your words, stops anything you do or costs you anything.",
        "Say what goes where: a beanie on your head, your phone in your right hand, a pistol in its holster, papers in your backpack. People see what you wear and what's in your hands.",
      ],
    }],
  },
  // runtime/businessDays.js paidOut, recap.js, turf/ground.js withBoss, people.js, recordChanges.js (docs/integration/first-summer).
  {
    id: "2026-12-first-summer",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "From February to the summer",
      items: [
        "A business in your own name is paid out of your bank and then the cash on you, so it no longer goes short while you're carrying plenty. The form to start one counts your cash too.",
        "The money on Your week adds up: under the six largest sums it says what the smaller ones come to.",
        "A gang's boss who joins you is somebody you know, so you can text them.",
        "Someone's card no longer says \"not met yet\" once you've met them.",
        "Small sums in Saved to your records are exact: £1,500 is £1.5k, not £2k.",
        "Win all three Mirrors back and you are the Emperor now, not the Sovereign.",
      ],
    }],
  },
  // runtime/shop.js, character.js purseOf, turf/ground.js, turf/trade.js (docs/integration/four-answers).
  {
    id: "2026-12-whose-money",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Cash, and whose money it is",
      items: [
        "The black market takes cash only. Its page says how much you have on you. The Shop still takes your bank.",
        "To get cash out of the bank, tell your Advisor. Your streets pay in cash too.",
        "While you are one of your other identities, he pays for gifts, money you send and streets. Streets you take as him pay him.",
        "Taking over a gang that stands with you is quick, and the screen now says why.",
        "A new Fate: Rise to Power starts with your height, build and how defined you are filled in, so training counts from the first day.",
        "Starting Fate: Rise to Power doesn't ask for your home country any more: its story is set in London. Import the scenario again to have it.",
      ],
    }],
  },
  // runtime/leadersAbroad.js, PoliticalMap/flatMap.js (docs/integration/leaders-abroad, BUGS.md B-180 and B-181).
  {
    id: "2026-12-prime-ministers-abroad",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Leaders abroad",
      items: [
        "Presidents, kings and Prime Ministers change on the day they really did, up to 2026, in nearly every country. France no longer has Manuel Valls for ever, and Charles is King after the Queen.",
        "France's follow your game: if somebody else is elected President there, the real Prime Ministers after that don't come.",
        "A leader you changed yourself stays changed. Best seen in a new game: one begun before this only gets the changes still to come.",
        "On the Political map, the box of names over a number goes away once you've opened its list.",
      ],
    }],
  },
  // src/SceneMaker/js/page (page.js, folk.js, others.js), stage/stage.js pieceOf.
  {
    id: "2026-12-maker-put-right",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "The scene maker, put right",
      items: [
        "In the scene maker, press the armchair, the rug or any part of the coffee table to move it. Most presses on them used to miss.",
        "Somebody you add stands on the floor, never on the coffee table.",
        "Undo takes back one thing at a time, even straight after another Undo.",
        "In a low window all nine tools can be reached.",
        "A name you've typed stays while you try other looks, and Ctrl+S saves while you're typing.",
        "Pick somebody new in the scene maker and they come all at once. Before, they had the last person's hair and clothes for a moment.",
        "The small pictures under a scene are always of that scene, never left over from the one before.",
      ],
    }],
  },
  // runtime/recap.js, shop.js, turf/areas.js areaSaid, PoliticalMap/topRow.js (docs/integration/first-month).
  {
    id: "2026-12-first-month",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "The first month, put right",
      items: [
        "If a time skip leaves bills you couldn't pay, Your week says so and how much. With nothing left it used to say nothing.",
        "While you are one of your other identities, the Shop spends his money and what you buy is his.",
        "Tell your Advisor \"Kingston\", \"Chelsea\" or \"the City\" and it knows which borough you mean.",
        "The card of a borough no longer goes behind the bar at the bottom, and the Events no longer cover the map's colours.",
        "A single day on your statement says \"1 day\".",
      ],
    }],
  },
  // runtime/appearance.js, you/BodyAndLooks.jsx, phoneTexts.js knowsHisLooks (R-1).
  {
    id: "2026-12-body-and-looks",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "How you look",
      items: [
        "You, Body and looks is a page of its own now. Set your height, build, face, hair, eyes, skin, beard, marks and how you dress. Your own words are still there.",
        "How good-looking you are is yours to pick, 1 to 10. The game never changes it.",
        "Your Advisor, time skips, scenes and calls are told how you look, just as you set it.",
        "Training shows. Every 12 sessions you keep make you a step more defined, and every 40 a step more built. You can switch the second one off. Missing a session takes nothing away.",
        "When the story changes your hair, beard, clothes or leaves a mark on you, the page follows. It says what changed, and you can put it back.",
        "People who have met you know how you look when they text, and in group chats. Send somebody a photo and they know from then on.",
        "On the dating app, how good-looking you are counts in who likes you back. They still choose for themselves.",
        "\"Make my figure match\", on the same page, sets your figure in scenes to how you look. It only happens when you press it.",
        "Being good-looking has no price any more: nobody treats you as only a face.",
      ],
    }],
  },
  // runtime/character.js settleCharacterPeriod, runtime/startForm.js, scripts/scenarios/rise-to-power.mjs.
  {
    id: "2026-12-cash-and-birthday",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Your cash and your birthday",
      items: [
        "When your bank can't pay your bills, the cash on you pays the rest. The bank always pays first.",
        "Your streets pay you before your bills come out, so this month's cash can pay this month's bills.",
        "Fate: Rise to Power now asks for your date of birth on its start form. It's filled in as the story has it, and you can change it.",
      ],
    }],
  },
  // GameUI/editLook.jsx, runtime/lookAlone.js.
  {
    id: "2026-12-edit-from-page",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Edit how they look",
      items: [
        "Open somebody's page and press Edit how they look: the scene maker opens with only them in it.",
        "The same for you, at the top of the You screen.",
        "It needs their age on their card. The first time, it may ask if they are a woman or a man.",
        "Text or tell Seraphina, Valeria or Sophie one of the private lines you two share, and she can know you by it.",
        "Change who leads a country abroad with an Action, and they stay: the real next leader no longer takes over from them.",
        "With your Advisor and your phone both open, the map's colours no longer slip under the phone.",
        "Rostra finds anybody you follow, even if they haven't posted yet.",
      ],
    }],
  },
  {
    id: "2026-12-your-list",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "From your list",
      items: [
        "A new game opens straight on its own screens. The old map and its buttons no longer come up first.",
        "Whoever wins a vote abroad is put in office by itself, in more of the ways the story can tell it.",
        "Where it still asks who holds an office, it opens on the one that was voted on.",
        "Each of the three women from your past lives has one sentence she knows you by. It's on her page: text it to her and she knows, every time.",
      ],
    }],
  },
  // SceneMaker/js/stage (pace.js, the light), people/people.js (hair laid once the slider rests).
  {
    id: "2026-12-better-scene-maker",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "A better scene maker",
      items: [
        "The scene maker keeps up when you drag a slider, even on somebody with long hair.",
        "The scene maker opens a little sooner, its sliders keep up better, and a new hair style goes on in about half the time.",
        "It draws more lightly while things move and as sharply as your screen can show once they stop. If your computer is busy for a moment, the picture gets its quality back afterwards.",
        "The small moving pictures in a scene stay sharp now. They used to turn blocky after a second.",
        "New light in every room: black is black, skin has depth and faces have a lit side and a shaded one.",
        "Thirty-eight new faces to start from, women and men: White, Middle Eastern and South Asian, East Asian, and African. The older ones are still there, with fourteen more sliders for the face, an age, freckles, beauty marks and scars. They're under Body.",
        "Nine more sliders for a face: how far the nose sticks out, its tip, its bridge and between the eyes; cheekbone height, face width, jaw corners, a chin dimple and under the chin.",
        "Glasses sit on the nose, whatever its shape.",
        "Skin is matte and has colour in it on every tone, lips are soft and no two faces have the same mouth, brows look natural, and sixty looks sixty. Four new tones: Sand, Bronze, Cocoa and Ebony.",
        "Dark skins are easier to tell apart, and shadows on a face are smooth.",
        "Close up, the room behind a face goes softly out of focus.",
        "Say on somebody's page which country their family is from, and the face they're given usually fits it.",
        "Everybody in your game you haven't made has a look of their own from their name: their own nose, mouth, eyes, brows and jaw, a build, hair and clothes, the same every time.",
        "Surprise me, under People, makes somebody new.",
        "New hair in thick locks: eleven new styles for her and seven for him, curls and braids that hold their shape, and full beards.",
        "Hairlines are soft, with hair falling over them, beards are full, and each man has brows and eyes of his own.",
        "Long hair falls in smooth waves, and lies over her shoulders and whatever she wears.",
        "Long hair stays where it lies on her clothes whichever way she turns her head.",
        "Seraphina, Valeria and Sophie are three different women now, made again with the new faces and hair.",
        "Far more clothes: jackets and coats that go over a top, suits and ties, dresses, skirts, hoodies, heels and long boots, sunglasses, and patterns.",
        "Every garment is cut again: clean lines, a few soft folds, straight trouser legs, dresses that fall, and shoes with laces, soles and heels.",
        "Hats, scarves, gloves, belts and watches, and new jewellery: crosses, a crucifix, lockets and pearls. They're under Clothes.",
        "Skirts, dresses and coats lie over the lap when somebody sits, and hands rest on them.",
        "A coat, a jacket or a scarf lies properly over what is worn beneath: no patches of skirt or blouse come through.",
        "A long coat folds softly on the lap when somebody sits and falls open there, and the dress and legs under it are whole.",
        "Trousers go neatly into long boots, a shirt's collar lies on a waistcoat, and collars and sleeveless tops stay whole when an arm goes up.",
        "Turn both Weight and Muscle down and a man is slim all over, shoulders and arms too.",
        "Swimwear, nightwear and underwear to choose from: swimsuits, swim shorts, pyjamas, dressing gowns and more.",
        "Two new places for your scenes: a café and an office. The living room and the bedroom have new furniture, doors and pictures.",
        "Faces move as a whole: cheeks and eyes go with a smile, a laugh shows teeth, and lips shape words. Four new faces to pull: Warm, Amused, Worried and Cross.",
        "In scenes, hands rest on the other person where they used to sink in, elbows and hands no longer jump, and standing and hugging look more natural.",
        "An arm round the shoulders goes over and behind the neck, not through anybody. Sitting and talking, his arm lies along the back of the sofa or the bench, whatever size the two of them are.",
        "Held hands close round each other, and nobody dances in the other one's shoes.",
        "As a kiss ends, a nose no longer goes so deep into the other one's cheek.",
        "Arms folded really folds them now, standing or sitting, whatever their size.",
        "Whoever listens in a scene answers with their face: half a smile, a raised brow, a look away and back.",
        "Going to another room in the scene maker no longer stops in front of dark walls.",
        "Sit somebody down in Plain and a seat comes out for them. It goes when they get up.",
        "A new scene has you in what you're wearing in the game. You can still change it there.",
        "When new clothes or hair take a moment to arrive, the scene maker says that they're coming.",
        "Open somebody from your game and it knows who they are. It no longer asks for their name twice.",
      ],
    }],
  },
  // runtime/turf, PoliticalMap/turfOver.js, power/UnderworldTab.jsx (S-2).
  {
    id: "2026-12-turf-and-gangs",
    kind: "major",
    date: "2026-12-25",
    banners: [{
      theme: "theStreets",
      title: "Turf and Gangs",
      subtitle: "London is cut up, and it can be yours",
      lead: "Seven gangs hold London's boroughs. Take their streets one by one or a whole gang at once, and run what you like on them. It's open whichever life you live, and it all counts for the Warlord.",
      sections: [
        {
          heading: "Turf on the map",
          icon: "flag",
          items: [
            "Open the United Kingdom on the Political map and press Turf to see whose streets are whose. Yours are gold.",
            "Press a borough to fight for it or buy it. You see the days or the price first, and a fight you start is always won.",
            "Streets you hold pay you in cash, and their men are yours. Each borough you take raises your Underworld standing.",
          ],
        },
        {
          heading: "The gangs",
          icon: "swords",
          items: [
            "Each has a boss, men and streets of its own. They're all on a new page, Underworld, in Power.",
            "Take one over, buy it out, or join with it and count its men as yours.",
            "Once you deal with a gang, its boss is one of your People. You can also just tell your Advisor what you want done.",
          ],
        },
        {
          heading: "What you run there",
          icon: "book",
          items: [
            "Hire dealers, set up rackets and open an escort house. Each says what it costs and brings before you pay.",
            "The women at the house asked to work there. Each keeps most of what she earns and goes when she said she would.",
          ],
        },
      ],
    }],
  },
  // PoliticalMap/lifeMarks.js, LifeHere.jsx (B-125).
  {
    id: "2026-12-life-on-political",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Your life on the Political map",
      items: [
        "The people in your life, your home, your cars and your businesses are on the Political map now, with the same icons as on the Atlas. You see them on Plain and on Yours.",
        "Where several are close together there's one icon with a number. Go nearer and it comes apart, or press it for a list of who's there.",
        "Press anybody to open their page.",
        "You can go much nearer on the Political map: one city can fill the screen.",
      ],
    }],
  },
  {
    // GameUI/phoneShop.jsx, runtime/shop.js, runtime/drugs.js (docs/integration/shop/README.md).
    id: "2026-12-shop",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "The Shop",
      items: [
        "Your phone has a Shop: clothes, gear, gifts and gadgets, paid from your bank and kept with your things.",
        "Press the lock at the top and you're on the black market: drugs, fake papers and the rest.",
        "Take something and the story knows it for the rest of the day. It wears off by tomorrow.",
        "Offer some to somebody by text. They say yes or no themselves, and you'll notice it in how they write.",
      ],
    }],
  },
  // GameUI/people/FacePhoto.jsx, runtime/personPhotos.js.
  {
    id: "2026-12-your-own-photos",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "Your own photo for anybody",
      items: [
        "Open somebody's page and press the circle with their initials to give them a photo of your own.",
        "It shows wherever their initials did: People, your phone, Rostra and the people in power.",
        "Press it again to change it or take it off.",
        "A picture you put on somebody's card in the scene maker shows in the game as well, and the other way round.",
      ],
    }],
  },
  // SceneMaker/js/page (who is here), runtime/sceneMoves.js, GameUI/scene.jsx (before a scene).
  {
    id: "2026-12-who-is-there",
    kind: "minor",
    date: "2026-12-25",
    banners: [{
      title: "The right people in your scenes",
      items: [
        "The scene maker opens with whoever is in your scene, by name, in place of the last people you had in it.",
        "A move you've made is only the movement now: whoever you're with is who you see in it, never the woman you made it with.",
        "Somebody you haven't made a look for has a plain one of her own, the same every time.",
        "What you hadn't finished is kept on the scene maker's first page, for when you want it.",
        "New when you start a scene: change how everybody looks before it begins, with Edit in the scene maker.",
      ],
    }],
  },
  // GameUI/scene.jsx and GameUI/night, runtime/sceneNight.js: the scene screen rebuilt (docs/integration/the-night/README.md).
  {
    id: "2026-12-the-night",
    kind: "major",
    date: "2026-12-24",
    banners: [{
      theme: "theNight",
      title: "The night",
      subtitle: "The scene screen, rebuilt",
      lead: "The two of you across the whole top of the screen, the story in one place, and a night that answers how you play it. Every number on it is there to see, and says why it moved.",
      sections: [
        { heading: "One screen", icon: "book", items: [
          "The picture fills the top and follows the position, the moment and what comes after.",
          "Your voice and hers speak over it. Press either one to do what it says.",
          "The whole night stays in one box, the newest brightest, and a long reply opens at its first line.",
          "Everything else you can do is open underneath. Nothing is behind a tab.",
        ] },
        { heading: "You set how it goes", icon: "gear", items: [
          "Pick how close, how fast and which position, then carry on. They stay as you left them.",
          "She has a pace and a closeness she loves. Find them, and she remembers.",
          "The same for too long builds up. A change lets it go, and she feels it.",
          "Tension starts from what is true between you: a first time, days apart, somebody who suspects.",
        ] },
        { heading: "The edge", icon: "star", items: [
          "When you get there it stops and asks: hold back or let go, and where.",
          "After that, go again, take a shower together, or end the night. It no longer ends by itself.",
        ] },
        { heading: "It carries on", icon: "people", items: [
          "The chance of a child is on the screen as it moves: the number you see is the number used.",
          "What the night changed is there the moment you end it. The write-up comes in when it's ready.",
          "How it left her is remembered, and starts the next one.",
        ] },
      ],
      button: "Goodnight",
    }, {
      theme: "theNight",
      scene: "morning",
      title: "The morning after",
      subtitle: "What a night leaves behind",
      lead: "A night doesn't stop at the end of the scene. It shows on her page, in her texts and in the next one.",
      sections: [
        { heading: "Her page", icon: "people", items: [
          "How your last night left her, what you each think of the other out of ten, and how used to you she is.",
          "What you've found out about her stays there: her pace, how close she loves it, her sweet spot.",
        ] },
        { heading: "Her texts", icon: "phone", items: [
          "Somebody with a partner can be left guilty, glowing or hooked, and it shows in how she texts and calls until your next night.",
          "One you've left hooked may well text you first. One who feels guilty wants to talk before anything else.",
        ] },
        { heading: "Who she's with", icon: "eye", items: [
          "An affair says whether they're dating, engaged or married. Change it on her page or in the list.",
          "It counts: the closer they are, the higher the tension starts.",
        ] },
        { heading: "Yours to set", icon: "gear", items: [
          "On the Bedroom's page, say who each position brings on fastest, and where each finish goes.",
          "A night with an older woman counts as two towards your next stage.",
          "Undo a night from the chat and all of it goes, everywhere.",
        ] },
      ],
      button: "Good morning",
    }],
  },
  // AI/intervene.js, runtime/foundPeople.js, SceneMaker/js/people (his hairline), runtime/countryParts.js.
  {
    id: "2026-12-in-its-place",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Each thing in its place",
      items: [
        "What you learn during a time skip is shown on the day you learned it, in among the other events. Intervene can stop on that day.",
        "Go back to before you met somebody new, and they're waiting to be met again. Before, they were gone for good.",
        "The scene maker's first screen shows the new people.",
        "Up close his hair no longer ends in a hard line, whichever style he has.",
        "How far a country is heard goes by its size now, not only by how calm it is. Russia is respected, and small, quiet countries no longer count for more.",
      ],
    }],
  },
  {
    id: "2026-12-first-days",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "The first days",
      items: [
        "Shares you own count in what you're worth, and a share's price has its pence.",
        "What you can't afford says what it costs and what you have.",
        "A business you haven't opened says so: it pays its staff and earns nothing until you launch it.",
        "Powers that are asleep are listed apart on your Overview.",
        "Somebody with a title is one person: Sir Julian Marchbank is no longer a stranger as well.",
        "The start form has the room there is.",
      ],
    }],
  },
  // scenarios/Fate-Rise-to-Power-1.2-Scenario.zip, made by scripts/scenarios/rise-to-power.mjs.
  {
    id: "2026-12-fate-rise-to-power",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "A new story: Fate: Rise to Power",
      items: [
        "London, 1 January 2016. You're 18, nearly broke, and you've sworn revenge on the company that priced your mother's treatment out of reach.",
        "Pick how strong you start: the genius, the ring awake, or every power at once. Any power can be put to sleep or woken on your Powers page.",
        "That company is real. Buy its shares, take it over, break it or expose it. The man who runs it is your first enemy.",
        "The three voices only tempt you. What you do is always up to you.",
        "The form you send at the start no longer fills the chat with the game's own notes.",
      ],
    }],
  },
  // runtime/hisChildren.js: the Warlord's and the Paragon's own counts of his children.
  {
    id: "2026-12-his-children",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Whose child is whose",
      items: [
        "The Warlord's Ledger now counts your bastards: any child of yours that nobody has claimed.",
        "The Paragon's Ledger keeps your legitimate children, the ones by a wife or girlfriend, or that you've said are yours. It also shows which of the Mirrors you know he'd like a child with.",
        "The Architect's Shadow Ledger keeps the ones raised by other men, now with any whose affair you never gave a voice. Every child is in one ledger only, and moves by itself when you claim it, hide it or keep out of it.",
      ],
    }],
  },
  // runtime/smallScenes.js and SceneMaker/js/small: the picture beside a scene. SceneMaker/js/page/shape.js: Shape.
  {
    id: "2026-12-small-pictures",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "A picture beside every scene",
      items: [
        "A small moving picture sits beside the story in a scene: the two of you on the sofa, a slow dance, a kiss, under the covers, asleep after.",
        "Every position has a picture of its own, and it changes as soon as you press one. They show you close, never the act: the story tells the rest.",
        "It uses the looks you've made for them in the scene maker. A move of your own plays in the same place.",
        "Change any of those pictures yourself: they're on the scene maker's first screen, ready to open, with covers you can pull up and down. Save it and yours plays in place of the ready one.",
        "They look at each other, wait, and move together now: one leads and the other answers.",
        "When you finish in a scene it is always counted: tonight's number, where, the night's record, and whether a child could come of it.",
        "Everybody in the scene maker has a new face, better skin and clothes that fit, and each of the 18 hairstyles sits on their own head.",
        "Shape, new in the scene maker: pull, swell, shrink, smooth and flatten anybody by hand, anywhere on them, and draw new parts straight onto them.",
        "Body parts go anywhere too, on limbs you've added as well, with five new places to pick from. From between the legs, tentacles and listening ears don't wind together with the other person's.",
        "In Hug, Dance and Kiss their hands rest on each other properly.",
      ],
    }],
  },
  // runtime/generationLimits.js: the scenario designer's Rules & AI page, and a game's Edit.
  {
    id: "2026-12-your-lists",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "You say what can be made up",
      items: [
        "Two new boxes in a scenario's Rules & AI: what can be generated, and what can't. Fill them in, in your own words, before you play.",
        "Your AI reads them before it makes anything up: events, people, companies, news, messages and scenes.",
        "Already playing? Edit your game and you'll find the same two boxes under World.",
        "The page shows exactly what is sent, word for word. Leave both empty and nothing is.",
        "The rules for people you describe in the scene maker are there too, to read and change. The writing assistant can do it for you.",
      ],
    }],
  },
  // All of the one look together (docs/integration/one-look/plan.md), which reaches him at once: what each part of it is, is in the cards below.
  {
    id: "2026-12-six-places",
    kind: "major",
    date: "2026-12-24",
    banners: [{
      theme: "oneLook",
      scene: "six",
      title: "One look",
      subtitle: "Six places, and everything leads somewhere",
      lead: "Every screen of your life has been made again, to look and work the same way. You, People, Business, Power, Science and Actions are one bar along the bottom, on a computer and on a phone.",
      sections: [
        { heading: "Six places", icon: "map", items: [
          "People has your circle, whoever you know and those you haven't met, with how attractive each of them is.",
          "You has who you are and your three lives. Business has your companies, your money and your deals.",
          "Actions has what you do next and your week. Science has your discoveries, your robots and your projects.",
        ] },
        { heading: "Everything leads somewhere", icon: "star", items: [
          "Press a gold name, a person, a company, a place or a vote, and you're on its page. Back takes you where you were.",
          "The events, your phone, Rostra and your Advisor have bigger writing and the same names to press.",
        ] },
      ],
    }, {
      theme: "oneLook",
      scene: "lives",
      title: "Three lives",
      subtitle: "One for each side of you",
      lead: "The Warlord, the Architect and the Paragon each have an aim now, deeds only that life does, and a count of how far you've come.",
      sections: [
        { heading: "An aim for each", icon: "flag", items: [
          "Take a nation, place a child, give the world something it loves. Write it puts a deed's words in your Actions, for you to change.",
          "Years to come has every event ahead that you remember, and a way to use each before it happens.",
        ] },
        { heading: "A child on the way", icon: "people", items: [
          "A pregnancy is lived now: scans, the first kick, a name to choose, and a birth with its hour and weight.",
          "Dick's book adds up: every night is counted once, for the right woman.",
        ] },
      ],
    }, {
      theme: "oneLook",
      scene: "years",
      title: "Five years on",
      subtitle: "Quicker, and nothing forgotten",
      lead: "Made-up lives were played from 2016 to the end of 2020, a month at a time, and what went wrong in them is put right. Every line of what's new is behind the logo in the main menu.",
      sections: [
        { heading: "What you do counts", icon: "gear", items: [
          "A discovery does something for good: for your body, your companies, your soldiers and your votes.",
          "Each business says why it earns or loses, and what would help.",
        ] },
        { heading: "Nothing forgotten", icon: "book", items: [
          "Investors keep their shares and signed deals go on paying, however many come after.",
          "There's room for four hundred people in your life.",
        ] },
        { heading: "Quicker", icon: "sun", items: [
          "Every window opens sooner, You and Power in half the time or less.",
          "The game's own part of a month's skip takes a quarter less.",
        ] },
      ],
      button: "Begin",
    }],
  },
  // Space (runtime/space/, Game/Space/; docs/integration/space/README.md), and when launches are played (Map/strikeQueue.js).
  {
    id: "2026-12-space",
    kind: "major",
    date: "2026-12-24",
    banners: [
      {
        theme: "planets",
        scene: "launch",
        title: "Space is yours to go into",
        lead: "Press Space on the map's bar. Put up satellites that do real work, fly your own rockets, and watch each launch go up from your own site.",
        sections: [
          { heading: "Satellites that work", icon: "eye", items: ["Internet brings in money every month. Phones make your companies grow faster, and weather makes them cost less.", "Watching makes your soldiers fight better, and shows how strong any country's army really is."] },
          { heading: "Launches you can see", icon: "star", items: ["A launch plays once, from the right place, when you can see it. The map goes there first.", "What it carried flies off over the map, and goes round the Earth on the Space screen.", "Satellites sent up from a site opened the same week are no longer lost."] },
          { heading: "The way up", icon: "gear", items: ["Hire a place on somebody's rocket today. Research Rocketry for your own, and Reusable Rockets to carry other people's things for money."] },
        ],
      },
      {
        theme: "planets",
        scene: "journeys",
        title: "Go to the planets",
        lead: "Every planet stands where it really is on your day. Press one, and send a craft or people there.",
        sections: [
          { heading: "Real journeys", icon: "map", items: ["A rocket to Mars waits for the planets to line up, then takes eight months. Better engines leave sooner and get there faster.", "Your ships are on their way as the days pass. Each finds something, and can come home."] },
          { heading: "Places to live", icon: "people", items: ["Build a station, a Moon base or a base on Mars. Add homes, a farm, an ice mine, a laboratory.", "Moon bases and satellites from your Actions are there too, and you can put them to work."] },
          { heading: "Also", icon: "flag", items: ["Fireworks when a vote or a war goes your way, and parachutes when your soldiers go into a country.", "The Moon and Mars are inside Space."] },
        ],
        button: "Go up",
      },
    ],
  },
  // Every screen and button gone through in a new game (docs/integration/hunt-b/README.md).
  {
    id: "2026-12-every-button",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Every button pressed",
      items: [
        "Your nights add up: your Advisor telling a night again doesn't add another, and every page has the same number.",
        "Type a lower number in the log and the nights go with it. At nothing, she's off it.",
        "The log won't take a night with your family, or on a day that hasn't come.",
        "A pregnancy you write down by hand has a due date now, and is born on it.",
        "The Warlord's page counts a night with two as one night.",
        "After the start form, your message shows your answers and not the game's own notes, and your past is there to its last word.",
        "What you learn is under Your life in the events, not Economy.",
        "The map's colours stand clear of your phone, and follow the date when your Advisor opens.",
        "On the Space screen, the map buttons and everything on the bar work: whatever you press comes up.",
        "An election is listed once on My standing, and a country where a few know you says so.",
        "Your phone calls them your father and your mother. JAX is no longer a country.",
      ],
    }],
  },
  // Found by playing the built game through on a PC (docs/integration/played-on-a-pc/README.md).
  {
    id: "2026-12-played-on-a-pc",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Put right by playing it",
      items: [
        "Watching a vote counted, both sides' numbers show beside a country's card.",
        "With the events and your Advisor both open, the map's buttons use the room there is, and none covers another.",
        "Your week lists only people whose lives touched yours, not somebody you have never met.",
        "The Political map's buttons are one small row at the top, beside the date, and no longer lie over the map.",
        "There are three maps to press now: Political, Atlas and Space. Atlas is the world with its streets always on. World, which was the same map without them, is gone.",
        "A vote counted today says so under Coming up, and who won.",
        "Business talks nobody touches for a year go quiet. They stay in your Deals as they stood: take one up again there, or tell your Advisor.",
        "Presidents and Prime Ministers abroad change on the day they really did, in 96 countries, unless your game has gone another way there.",
        "Nobody writes that somebody who has died is feeling happy.",
        "A vote abroad is recorded when it's told: whoever wins Taiwan's or Portugal's presidency holds it, and nobody says that country still has to vote.",
        "Opening your game no longer plays every launch you ever made again. Each plays once.",
        "A satellite you launch flies off over the map and is gone in a few seconds. It no longer circles the map for ever: find it on the Space screen.",
        "What the game changed, under a time skip, tells you only what you'd miss, once, and says what it was.",
      ],
    }],
  },
  // Everything a time skip does, gone over (docs/integration/time-skips/README.md).
  {
    id: "2026-12-skips-gone-over",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Time skips, gone over",
      items: [
        "An Action you give a second time now happens a second time. Some used to stay on your list as overdue for good.",
        "France, Germany, America, China, Russia and Saudi Arabia have numbers that move from the first day, as Britain's do. Any other country's begin to move the day something happens to it.",
        "Countries feel the big real events of the years after 2016 too, the pandemic among them.",
        "A country with a new leader no longer loses its Support for good, and a change of leader the story tells is kept more often.",
        "Once you lead a country, the story treats you as its leader, not as a private person.",
        "A real event you've stopped stays stopped. The story can say it didn't happen here, and why.",
        "The story remembers your private past, in a short paragraph for each year. It never becomes news.",
        "A very long skip tells more, so real history no longer crowds out your own life.",
        "Bills you can't pay weigh on you by the month. Going day by day no longer sends your stress to 100 in a few weeks.",
        "Going day by day, a mortgage runs down and can fall behind, as it does over a month.",
        "An Advisor's answer that gets cut off says so, and no half-written line of it is saved.",
        "Your AI reads less at every skip: what was left of the old way countries were run is out of it.",
      ],
    }],
  },
  // The Advisor's Action cards, a skip that fails, the Events panel's notes, a country's numbers (docs/integration/plain-words/README.md).
  {
    id: "2026-12-plain-words",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Plainer words",
      items: [
        "Dates are said in words, 12 Feb 2017, on the pages that still had them the computer's way.",
        "Clear asks once before it empties a talk with the Advisor, on a computer too.",
        "An Action you approve is \"added to your Actions\", not \"queued\", and when one can't be added the message says what to do.",
        "When a time skip goes wrong, it says so without the machinery.",
        "What the game changed in a skip is told in whole sentences, and the notes meant for the AI are folded away under them.",
        "Something you learn reads \"now knows Basic Fitness (Body)\", not \"a tier 1 advance\".",
      ],
    }],
  },
  // runtime/keepLive.js, circle.js toldCircle, people.js togetherDays, ventures.js stageNow (docs/integration/long-life/README.md).
  {
    id: "2026-12-a-long-life",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "A life of years keeps what counts",
      items: [
        "An investor keeps his shares, and a signed deal goes on paying, however many offers and deals come after.",
        "A new job, course, enemy, routine or business is never refused because old ones fill the list.",
        "There's room for four hundred people in your life, each with a card.",
        "Last seen follows your plans and your nights together, so it no longer stands still for years.",
        "A business that loses people says it's shrinking, and a thing you buy is worth what you paid.",
        "Your year at university goes up each year, on the day you began.",
      ],
    }],
  },
  // GameUI/phone*.jsx, window/trail.js, runtime/comingUp.js calendarWith (docs/integration/phone-apps/README.md).
  {
    id: "2026-12-phone-leads-on",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Your phone knows more, and leads somewhere",
      items: [
        "Calendar has everything with a day: votes, birthdays, deals that want an answer, a baby due, a launch, a course that ends, what you've promised.",
        "Names on your phone are links now: a person, a company, a vote, a headline. Back brings you to the same place on your phone.",
        "Text or ring somebody from their page and Back is their page again. Show a place on the map and Back is Maps.",
        "A contact's card has how attractive they are, what they want, and a child on the way.",
        "Bigger writing, and buttons a thumb can hit.",
      ],
    }],
  },
  // runtime/worldLookups.js, politicalActors.js, gameState.js, character.js (docs/integration/speed/README.md).
  {
    id: "2026-12-quicker",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Quicker",
      items: [
        "Every window opens sooner. You and Power open in half the time or less.",
        "Opening a game takes about a fifth less.",
        "When you skip past somebody you are meeting, the game's question about it comes into sight. It could be off the top of the list, so the skip seemed to do nothing.",
        "The game's own part of a time skip takes about a quarter less. How long your AI takes to write is up to your AI.",
      ],
    }],
  },
  // GameUI/window/BarButton.jsx, bar.css, hudDock.js, and a walk of every screen at phone size (docs/integration/phone-upright/README.md).
  {
    id: "2026-12-bar-of-six",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Six buttons, on a computer and on a phone",
      items: [
        "You, People, Business, Power, Science and Actions are one bar, each with its name, and gold while it's open. The Advisor and your phone are beside them.",
        "On a phone held upright they are along the bottom, and everything opens from there: You, Business, Power and Science too. A screen fills all the rest.",
        "Your phone is the whole screen on a phone, with room for every app.",
        "The map's buttons no longer lie on top of one another, so you can get back to the Political map with one press.",
        "What you do next and your week are both in Actions, and your projects are in Science.",
        "The search on the map no longer covers the map's buttons, and puts itself away when you open something.",
      ],
    }],
  },
  // runtime/lives.js, GameUI/lives/ (docs/integration/three-lives/README.md).
  {
    id: "2026-12-three-lives",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Three lives, each with an aim",
      items: [
        "The Warlord, the Architect and the Paragon each have a page under You, Your three lives, that says how far you are: nations yours, kinds of power in reach, countries that love something of yours.",
        "Each has deeds only that life does: take a nation, open a door, place a child, give something to the world, bury what they must not find out. Write it puts the words in your Actions for you to change.",
        "The woman of each life is in it with you once she is yours again.",
        "Years to come has what you remember: every event ahead, the votes among them, and a way to use each before it happens.",
        "Below it is what you have changed so far, country by country. The ledgers are all still there, under each life.",
      ],
    }],
  },
  // Game/GameUI/time.jsx, eventsWorkspace.css, whatChanged.jsx, YourWeek.jsx (docs/integration/one-look/events.md).
  {
    id: "2026-12-events-one-look",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Events in the new look",
      items: [
        "Events now look like Power: bigger words, one card for each, and a line down its side that says whether it's your life, your country or the world.",
        "Every name leads somewhere. Press who was there, who said it or a business of yours for their page, or a place to fly there. Back brings you to the event again.",
        "What changed for you comes first when you open a turn again, and each part of it opens its page.",
        "Next event stays in reach however long the event is.",
        "Your week is easier to read: what it was on the left, what it came to on the right.",
      ],
    }],
  },
  // runtime/household.js "What the log adds up to", dicksBook.js aimOf, GameUI/dickTab.jsx (docs/integration/dicks-book/README.md).
  {
    id: "2026-12-dicks-book-again",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Dick's book adds up",
      items: [
        "Every night is counted once, for the right woman, and every page says the same: his book, the log, her own page, the ledgers and the Bedroom.",
        "A night with two or more of them is one night, and what you did is counted once, not once for each of them.",
        "A shared night your Advisor or a time skip tells of counts for each woman who was there.",
        "His page starts with his aim: how many he has got pregnant, by whom, who is due and when, and the children born.",
        "The names in his book lead to their pages.",
      ],
    }],
  },
  // GameUI/people/, runtime/foundPeople.js (docs/integration/one-look/people.md). The other screens of the one look join this card.
  {
    id: "2026-12-one-look",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Everything in one place",
      items: [
        "People takes the place of Inner Circle and Household: your circle, the people you know and those you haven't met, in the look of Power. It opens on a phone too.",
        "Everybody has one page: what they want, how they feel, what's between you, what has happened, and what they lead to. Press a gold name to go there, and Back to come back.",
        "Haven't met has whoever is near you, in the news or in power, and how you could get to them. Somebody new, who fits this asks your AI for one person to meet, once each time you press it.",
        "You and Business take the place of Character: who you are and what you have in one, your companies and your money in the other.",
        "Every company, shop and app has a page: how it's doing, what it needs from you, who runs it and what it leads to. Firms for sale and the stock market are together under The market.",
        "Actions takes the place of the Week Planner too: your week a day at a time, what you do next, what you've settled, and everything coming up with a day of its own. It opens on a phone too.",
        "Science has what you're working on and when it'll be done, what you've found and what it does for you, your AIs, your robots, the Workshop, your labs and rivals, and your projects. It opens on a phone too.",
        "Your Advisor has the same look: bigger writing, a little wider, whoever you're talking to at the top, and all your commands in one row. Drag its edge to make it the width you like.",
        "Give a company a new name and it keeps what it owns, its deals, its shares and its Rostra account.",
        "Home and family, your followers, the log and your memories are pages of People now. Nothing has gone.",
      ],
    }],
  },
  // GameUI/scene.jsx, sceneStage.jsx, runtime/sceneMoves.js, src/SceneMaker (docs/integration/scene-ready/README.md).
  {
    id: "2026-12-scene-ready",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Moves of your own",
      items: [
        "A scene can show everybody who is in it, up to six people, in moves you make yourself. Press Make a move of your own to open the maker.",
        "Give a move a name and the words that start it. Type those words, or press its button, and it plays while the scene is written.",
        "The man in it is you, the character you play. Make anybody else, choose who they are in your game and save them: that look is kept, and they are the one you see.",
        "Change anybody's skin, take body parts off and put them on anywhere, and add horns, wings, tails or tentacles that reach for each other.",
        "Eighteen new hairstyles, and Copy a colour: pick up any colour you see and put it on hair, clothes or skin, whole or as a strip.",
        "Press X-ray in the maker for muscles, organs and bones, and point at any of them for its name.",
        "End a night, and while it is written up you see it from closer than ever: under the microscope, the race to the egg.",
        "Until you make a move, a scene looks the way it did, with its picture of the window.",
        "The scene's extra choices are now in tabs, with the box for your own words higher up.",
      ],
    }],
  },
  // runtime/expecting.js, GameUI/expecting.jsx (docs/integration/expecting/README.md).
  {
    id: "2026-12-expecting",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "A child on the way",
      items: [
        "A pregnancy is lived now: she tells you, there are scans, the first kick, a name to choose, and a birth with its hour and weight. Twins, now and then.",
        "A husband may believe the child is his, wonder, or find out. Then he stays, goes, or is left. What she decides is hers.",
        "You can offer to be there, keep quiet, pay, have a test done, say the child is yours, or keep out of it.",
        "People, under Home and family, asks when one may begin: Let it happen, Only when I'm trying, or Never. It starts on Never, as your game has always been.",
        "Your children have days of their own: a first smile, a first word, first steps, school and every birthday.",
        "Scans, due dates and your children's birthdays are on your phone's Calendar, and a skip ends with your family's news.",
      ],
    }],
  },
  // runtime/rostraNow.js, rostraLife.js, rostraNetwork.js (docs/integration/rostra-again/README.md).
  {
    id: "2026-12-rostra-again",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Rostra knows who you are",
      items: [
        "Win an office and Rostra shows it. Everybody there has heard of you, and your followers grow to match.",
        "Somebody who loses an office is a former one there, in what they post next and on their page.",
        "Your own followers no longer start again from nothing once you have forty companies.",
        "People who post about your companies know how each is doing.",
        "A company you open abroad speaks from the account of the one it came from.",
        "It is easier to read, on your phone too. On somebody's profile their name opens their own page, and a company's name opens the company.",
      ],
    }],
  },
  // runtime/ventures.js, firmSays.js, firmsForSale.js, companyDesk.js, industry.js (docs/integration/business-again/README.md).
  {
    id: "2026-12-business-again",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Your businesses make sense",
      items: [
        "An app, a game or a channel no longer goes bankrupt by growing. It takes on people only as fast as it can pay them.",
        "Each business says why it loses money, when it will pay its way, or what stops it growing.",
        "Before you start one, you see about what it costs to get going and what it makes after a year.",
        "Buy out a rival from your business's own page. Its places, people and customers become yours. Apps and games have rivals too.",
        "Lead a trade in a country and it counts in your standing there. Own over half of it and it counts for more.",
        "A security firm or an agency under one of your companies wins new clients again, and unpaid bills stop at three months' worth.",
      ],
    }],
  },
  // What his discoveries do in play (runtime/techAtWork.js; docs/integration/science-that-counts/README.md).
  {
    id: "2026-12-science-that-counts",
    kind: "minor",
    date: "2026-12-24",
    banners: [{
      title: "Your science changes the game",
      items: [
        "Everything you discover now does something for good. Body: you heal faster and train better. Mind: research is faster. Social: your name, charm and influence rise faster. Money: your companies cost less and grow faster.",
        "Craft builds faster in the Workshop, makes more in your factories and makes your robots fight better. Shadow keeps suspicion down. The Vault makes all your soldiers stronger.",
        "Many have something of their own. Persuasion counts in a vote, Community Organising grows your movements, Firearms Training makes your guards better, a second language helps your companies abroad, Investing brings better offers for them, Advanced Combat keeps your soldiers fresh longer.",
        "Big ones do more: Robotics, Energy Weapons, Lattice Warden Armour, Product Manufacturing, Lobbying. The Science screen says what under each one.",
        "Share a discovery with a country, on Science under Found. Its people live better by it, and it comes to depend on you, which counts when you want to be listened to there, or to take it over. Share a weapon and its army fights better too, unless your own soldiers face it.",
      ],
    }],
  },
  // Game/PoliticalMap/whereLeft.js (docs/integration/map-stays/README.md).
  {
    id: "2026-12-map-stays",
    kind: "minor",
    date: "2026-12-23",
    banners: [{
      title: "The map stays where you left it",
      items: [
        "A game opens on the new map every time, right where you were, with what you had open.",
        "Closing a card, or coming back from World, the Moon, Mars or the main menu, no longer zooms you out.",
        "A country you open from close by stays as close as you were. The map only slides if its card would cover it.",
        "Only Whole world takes you back out.",
      ],
    }],
  },
  // What the rework had left behind (docs/integration/what-was-missed/README.md): phoneLife.js moneyAYear, ventures.js hisOwnBusinesses,
  // runtime/laterBritain.js, votes.js voteDays, projects.jsx.
  {
    id: "2026-12-one-answer-on-your-money",
    kind: "minor",
    date: "2026-12-23",
    banners: [{
      title: "Your money adds up, and Britain votes",
      items: [
        "Your Overview, your Wealth page and the phone's Bank now give one answer on what comes in and goes out, with the businesses you own yourself in it. What you're worth counts them too.",
        "Britain goes to the polls in 2017, 2019 and 2024, as it really did, and is led by who it was in between, unless you've put somebody else in charge.",
        "Votes and elections are on your phone's Calendar and in your Week Planner.",
        "Projects shows what your own Fortune can put into them, not a country's treasury.",
        "The phone's Maps lists the businesses you own yourself and opens the map on them. An old plan whose day has gone no longer waits for ever.",
      ],
    }],
  },
  // runtime/votesLater.js (docs/integration/votes-after-2016/README.md).
  {
    id: "2026-12-votes-after-2016",
    kind: "minor",
    date: "2026-12-23",
    banners: [{
      title: "The big votes after 2016",
      items: [
        "France votes in 2017 and 2022, Germany in 2017, 2021 and 2025, and America in 2020 and 2024, each on its real day, state by state and region by region.",
        "Left alone, they go as they really did. Take a side in one and time stops on the day, as it does at home.",
        "If you've changed history, the vote is between whoever is there now: a President you put in stands again.",
        "You can stand in them yourself, and whoever wins takes over on the day they really did. A country that's yours holds no such vote.",
      ],
    }],
  },
  // His robots on the Political map, with voices and minds (runtime/regions/his/robots.js, PoliticalMap/squads.js, runtime/workers.js;
  // HazePURPLEx, 2026-12-22: the robots plan, and 2026-12-23: "carry on with the game please").
  {
    id: "2026-12-robots-on-the-map",
    kind: "minor",
    date: "2026-12-23",
    banners: [{
      title: "Your robots are on the map",
      items: [
        "Every squad has a small badge on the Political map, where it works, with how many there are. Close up they stand in their province; from far off, each country has one.",
        "Open a province to see what they're doing there, or press Send robots here. Their job goes with them.",
        "Give a robot a voice, in your own words, and it's in your phone's contacts. Text it, ring it, or tell it what to do next.",
        "Give it a mind: minor, medium, advanced, core, or one of the AIs you've built. One mind can run a whole squad.",
      ],
    }],
  },
  {
    // A day's building as one update (it was twelve small cards, of which a device shows four): politics-rework/plan.md "Four ways to the
    // top", units/plan.md, business-rework/plan.md step 3, good-times, firms-at-home, told-once, told-as-new, on-a-phone, runtime/laterYears.js.
    id: "2026-12-rise-to-power",
    kind: "major",
    date: "2026-12-23",
    banners: [{
      theme: "riseToPower",
      scene: "climb",
      title: "Rise to power",
      lead: "You start as a citizen nobody has heard of. There are four ways to the top now, and every one of them really gets there.",
      sections: [
        { heading: "Stand for something", icon: "flag", items: ["Stand for a council, for Parliament, or to lead a party. Time stops on the day. Lose, and you can stand again.", "Lead the party in power and the country is yours that day. Or win the general election: 650 seats, counted region by region on the map.", "Once you lead, spend the country's money on any province from its card, or call the election early."] },
        { heading: "Start a movement", icon: "people", items: ["Give it a name, what it stands for and the town it begins in. It grows by itself, faster with rallies and good deeds, and the map shows where it's strong.", "Make it a party and its people vote for it."] },
        { heading: "Or just take it", icon: "chess", items: ["Make a demand, with whatever you have behind you: people in the streets, robots, what they need, what they owe, a name they fear. You see what you've got against what it takes before you ask.", "Too little, and they laugh. In between, they hit back: raids, marches broken up, contracts torn up, an arrest. Your lawyer gets you out.", "Lead it yourself, or put somebody of yours in front and run it from behind."] },
        { heading: "All on one screen", icon: "eye", items: ["My standing, in Power, says how you stand and why, how far along each way you are, and what's coming up. Or just tell your Advisor what you want."] },
      ],
    }, {
      theme: "riseToPower",
      scene: "army",
      title: "An army of your own",
      lead: "Make fighters of any kind, put them in formation and send them. You give the orders. You never play the war.",
      sections: [
        { heading: "Design your own units", icon: "gear", items: ["People, enhanced humans, clones, robots, anything. Say what they are in your own words and press what they're good at. Everything can be five.", "Fast ones move the front further, tough ones last, hidden ones aren't found for weeks. They can heal, fly, cross water and more."] },
        { heading: "Put them in formation", icon: "wall", items: ["A line, a spearhead, a pincer, a wall or a reserve, with a name and somebody to lead it. Each really changes the war, and you see it before you send it.", "Change how it fights whenever you like, even at war."] },
        { heading: "Send it into a country", icon: "swords", items: ["You're told the odds first, and who would come to its help. Watch it land, then tell it to attack, hold, go home or ask for peace.", "A country it takes is yours to run: its laws and its money. It's all under Wars in Power."] },
        { heading: "Counters, not little men", icon: "map", items: ["Each part of an army is a counter: what it is, how many, and how worn out they are. Put the pointer on one, or zoom in, and it says what it's doing.", "They stand along the front, on ground their own side holds, and open out as they take more."] },
      ],
    }, {
      theme: "riseToPower",
      scene: "trade",
      title: "Own an industry",
      lead: "Buy the firms that feed yours, in any country, until it can't do without you.",
      sections: [
        { heading: "Buy a firm that's already there", icon: "star", items: ["Any country and any trade: gyms in France, a farm in Kansas, a bank in Cardiff. It comes with its people, its places and its customers.", "When a country's having bad times, its firms go at half price. Press Buy a firm in Ventures, or tell your Advisor."] },
        { heading: "Known for something", icon: "heart", items: ["Cheap, the best, good to work for, or not to be crossed. Each one changes how a company earns, and what the country gets from it."] },
        { heading: "Own the chain", icon: "gear", items: ["Let one of yours supply another, the farm to the cafés. Each one takes a tenth off what it costs to run, up to a quarter.", "Lead a trade and own what supplies it, and you have a say in how that country is run."] },
        { heading: "Good times bring customers", icon: "leaf", items: ["When a country's Economy is better than it was when you began, your businesses there get up to a quarter more customers. Bad times never cost you any.", "So the jobs you bring can come back to you. Each business says how many more it has."] },
        { heading: "Listed companies everywhere", icon: "map", items: ["About half are abroad now: robots in Osaka, medicine in Zurich, ships in Rotterdam. Take one over and it stands on the map where it really is.", "In a game whose market is already open, they stay where they were."] },
      ],
    }, {
      theme: "riseToPower",
      scene: "years",
      title: "The world after 2016",
      lead: "The real world used to go quiet when 2016 ended. Now it carries on to the end of 2025, each thing on the day it really happened.",
      sections: [
        { heading: "You know what's coming", icon: "eye", items: ["Storms, fires, rockets, science, sport, crashes and shocks, and nobody else knows. Buy early, warn people, be there, or stop it.", "If something you've done has already changed it, it doesn't happen the old way. Elections and wars aren't on the list: your game works those out for itself.", "It counts in the game you're already playing."] },
        { heading: "What you've won stays won", icon: "flag", items: ["Your story can't take back your seat, your party, your movement or your army. An old rule said a person has none of them."] },
        { heading: "Nothing gets lost", icon: "book", items: ["When the story changed something about you or your people but wrote it in the wrong place, the game threw it away. Now it's kept, on the right page.", "Once something has happened, a deal or a storyline no longer says it's still to come, so it isn't told to you as new a second time."] },
        { heading: "Easier to read", icon: "phone", items: ["Power and your Character page stand beside your Advisor, not over him, and Escape closes them. On a phone, how you stand and all four ways to the top fit one screen.", "Your Advisor and the story are told the same facts in fewer words, so all this costs you less to play."] },
      ],
    }],
  },
  {
    // The Political map as the game's home (docs/integration/the-map/README.md; HazePURPLEx, 2026-12-23 03:33: "i want the game to be
    // built around this"). src/Game/PoliticalMap/, src/runtime/regions/.
    id: "2026-12-the-map",
    kind: "major",
    date: "2026-12-23",
    banners: [{
      theme: "theMap",
      title: "The Map",
      lead: "Your game opens on a new map: every country in one clean colour, and every province yours to click.",
      card: { title: "Yorkshire", rows: [["People", "5.39 million"], ["Out of work", "6.1%"], ["Yours here", "Nothing yet"]] },
      sections: [
        { heading: "Click a province", icon: "map", items: ["Every American state, German Land and Chinese province is there, with real figures. It lifts out of the map with its people, its work, its economy and what you have there. The buttons at the top colour the whole world by any of them, or by friends and enemies."] },
        { heading: "It moves", icon: "leaf", items: ["Every time skip changes it. Build a factory or a city, and watch the place grow. The card keeps the line since January 2016."] },
        { heading: "Wars you can watch", icon: "swords", items: ["The front moves, armies go forward and land changes colour. Bombed places burn, and take years to rebuild."] },
        { heading: "Power", icon: "chess", items: ["Open it from the bar or from a country's card: how you stand there, and a page for everyone who matters, with what they want, what they've been up to and what you could ask of them.", "It takes the place of Politics on your Character screen, Laws, Government and the flag button. Everything they had is in it."] },
        { heading: "Look back", icon: "calendar", items: ["Slide to any day since the game began to see who held what, or watch a vote come in region by region."] },
        { heading: "Only you can see", icon: "eye", items: ["Yours lights up everything you own. Faith shows who follows you. History changed shows where the future you remember no longer holds."] },
        { heading: "America votes", icon: "flag", items: ["8 November 2016 is counted state by state, and won by electors, not by votes. Leave it alone and it goes as it really did. A leak, an advert or a rally can turn it, even in one state. Take a side and time stops on the night: watch the states come in."] },
        { heading: "Your old map", icon: "palette", items: ["It's on the Atlas button, with the streets."] },
      ],
    }],
  },
  // His companies in other countries (runtime/ventureAbroad.js, GameUI/ventureAbroad.jsx; business-rework/plan.md, step 1).
  {
    id: "2026-12-companies-abroad",
    kind: "minor",
    date: "2026-12-23",
    banners: [{
      title: "Your companies can go abroad",
      items: [
        "On a company's card, press Open in another country. Or tell your Advisor: \"open in Germany\", or \"open in Munich\".",
        "A manager is sent and it grows by itself. Each country has only so many customers, by how many people it has and what they earn.",
        "The card says where you stand: \"a giant in the United Kingdom, known in France, new in Germany\".",
        "The people it takes on count as jobs there. Employ enough and that country does better, and you have a say in it. It lights up on the map under Yours.",
        "America, France, Germany, China, Russia and Saudi Arabia have all five of their headlines now, as Britain does.",
      ],
    }],
  },
  {
    // runtime/hisPart.js, warOrders.js (war-rework/plan.md, "What an order from you does").
    id: "2026-12-your-part-in-a-war",
    kind: "minor",
    date: "2026-12-23",
    banners: [{
      title: "Take a side in a war",
      items: [
        "Every war in Power has a part for you now. You give orders and send help. You never play the war.",
        "Send money, arms, food or people to either side by telling your Advisor. They hold out longer for it, and they remember who sent it.",
        "Send your own robots, or the guards of a security firm. They're on the map where you sent them. They come home worn, and none is lost.",
        "Tell an army to attack, hold, go home or join in, or a government to ask for peace. They listen if you lead the country, its leader is yours or owes you one, or your say there is 60 or more.",
        "An Action still beats all of it: what you write is what happens.",
      ],
    }],
  },
  {
    // runtime/stateContracts.js (business-rework/plan.md, "Contracts with a state" and "Lending to a state").
    id: "2026-12-government-contracts",
    kind: "minor",
    date: "2026-12-23",
    banners: [{
      title: "Do what a government needs done",
      items: [
        "Feed their hospitals, build their roads, supply their army or lend them money. Tell your Advisor, or press What could I do for them? on a country's page in Power.",
        "It's a deal like any other, and only you sign it. You're paid, and the country really gets better at what it's for, for as long as it runs.",
        "They need you for it, which counts in how much say you have there.",
        "End it, and they go short. Their leader gets the blame.",
      ],
    }],
  },
  {
    // runtime/wars.js, warsTold.js (the one plan, piece 4; HazePURPLEx said yes on 2026-12-22).
    id: "2026-12-wars-that-play-out",
    kind: "minor",
    date: "2026-12-23",
    banners: [{
      title: "Wars play out by themselves",
      items: [
        "Every country has a real army now, by its true size in 2016. The country page says what yours is like. When a war starts, the game works it out day by day: who's stronger, who comes to help, and who has had enough.",
        "It's the same war however you skip, and there's no luck in it.",
        "Your Actions beat all of it. Write that a city falls or that a war ends, and it does. The war goes on from there.",
        "Allies bound by treaty come in by themselves, each when their army can get there. Nobody enters a country with nuclear weapons unless you write it.",
        "Power has a Wars page: who's winning, why, and what happened. Land being fought over is striped on the map. This takes the place of the War Room.",
      ],
    }],
  },
  // His robots (runtime/workers.js, GameUI/robotsTab.jsx; HazePURPLEx, 2026-12-23: "Robots").
  {
    id: "2026-12-robots-with-jobs",
    kind: "minor",
    date: "2026-12-23",
    banners: [{
      title: "Robots with jobs",
      items: [
        "Your robots have a page of their own: Character, under Business: Robots. Look in the box under your workbench first.",
        "Give one a job in your own words, and a place or a person if you like. It keeps at it until you change it, and its card remembers what it did.",
        "Build as many as you want at once. They're a squad with one name, one job and one card, and each one's parts are paid for.",
        "Tell your Advisor the rest: \"send ten of them to the hospital\", \"put Atlas on the door\", \"build me twenty more\".",
        "None of them breaks, gets lost or turns on you unless you write it.",
        "Things you built before are still in your Workshop. Any of them can be made a robot from the new page.",
      ],
    }],
  },
  // Fixes from the owner's own game (runtime/calendarNews.js, countrySums.js, whatChanged.js, Game/AI/recordCheckScope.js; BUGS.md
  // B-51, B-52, B-53, B-55, B-56, B-58, 2026-12-23).
  {
    id: "2026-12-news-moves-britain",
    kind: "minor",
    date: "2026-12-23",
    banners: [{
      title: "The news moves Britain",
      items: [
        "What you do in the chat makes news. The next time skip follows it up, and what your Advisor says has happened goes on your Actions by itself, with an Undo.",
        "The real events of 2016 now move Britain by themselves: the bombings in Brussels, the Panama Papers, the pound after the vote.",
        "What you tell your Advisor while time is skipping is saved when the skip is done, not lost. Undoing one push for a vote no longer loses the others.",
        "A shock you tell your Advisor about, like a Prime Minister being shot, heals over the years. Laws, votes and your Actions still last. What it had already done to your game heals too.",
        "The What changed card counts what you did in the chat since the last skip, and says when a new leader starts afresh.",
        "The flag button's National tab shows The country now, with the older figures under it.",
      ],
    }],
  },
  // The country's fifteen numbers (runtime/countryParts.js, countrySums.js), its page and the "what changed" card (HazePURPLEx,
  // 2026-12-22: "pretty much yes to all").
  {
    id: "2026-12-how-britain-is-doing",
    kind: "minor",
    date: "2026-12-23",
    banners: [{
      title: "Britain is alive",
      items: [
        "Britain now has an economy, living standards, support, stability and influence. The news moves them, you move them, and they move each other.",
        "See them in Character, under Politics: The country. It says how things are in words. Tap a line to see what it's made of and why it moved.",
        "Your companies count. Give a hundred thousand people work and Britain has more jobs, better pay and a happier public, over months and years.",
        "An Action can move any of it, or set it to a number. What you do lasts. Scandals and strikes fade.",
        "When something falls far enough it's a crisis, and the page says what you could do about it.",
        "After each time skip, a What changed card under the last event says what moved, and why.",
      ],
    }],
  },
  // Leading a country (runtime/leadersChanged.js, hisOffice.js; BUGS.md B-47; HazePURPLEx, 2026-12-22).
  {
    id: "2026-12-lead-a-country",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "Lead a country",
      items: [
        "Become Prime Minister or President and the game treats you as one: your office shows on the Politics pages of your sheet.",
        "The country's laws are yours to make. Write one on the Laws screen, tell your Advisor what you want, or order it as an Action.",
        "Your government takes no decision you didn't order. Ministers and other governments bring you what needs you.",
        "Had enough? Tell your Advisor that you resign. The country then chooses somebody else.",
        "Whoever takes over a country, you or anyone, starts with its support where the game began. The last leader's scandals go with them.",
        "Vote cards in the Timeline are folded to a few lines. Tap one for the rest.",
      ],
    }],
  },
  {
    // runtime/wants.js (the one plan, piece 3; HazePURPLEx said yes on 2026-12-22).
    id: "2026-12-what-people-want",
    kind: "minor",
    date: "2026-12-23",
    banners: [{
      title: "Everyone wants something",
      items: [
        "The people you know are after something of their own now: a seat in Parliament, a shop, a way out. Their page in your Inner Circle shows what they want and how far they've got.",
        "They get on with it as time passes, with you or without you. Back them, bargain, stand in their way or leave them to it. Leaving them to it costs you nothing.",
        "Help someone and they can owe you. It stays on their page until you call it in: \"Tell Imogen it's time she paid me back.\"",
        "At most two of them ask for your help in a month. Your own people come to you first and never go behind your back.",
        "Change what anyone wants by telling your Advisor, writing an Action, or using Edit on their page. JAX wants nothing for himself.",
      ],
    }],
  },
  {
    // runtime/businessDays.js (BUGS.md B-49; the one plan, piece 2; HazePURPLEx, 2026-12-22).
    id: "2026-12-business-by-the-month",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "Your businesses keep their own time",
      items: [
        "A business now grows the same however you skip. A café used to end the year with 6 staff if you skipped it in one go, and 108 if you skipped a month at a time. Now it's 108 either way.",
        "Customers, staff and money are counted on the 1st, 8th, 15th and 22nd of each month, and on the day something of yours comes out.",
        "A short skip with none of those days in it leaves a business as it was. Its days are in the next count, and nothing is lost.",
        "Your Ventures page shows when the next count is.",
        "A security firm or a consultancy hires ahead once a month, not once a skip.",
      ],
    }],
  },
  {
    // runtime/votes.js, countryDays.js (HazePURPLEx, 2026-12-22: "a skip should stop on election days so it plays out").
    id: "2026-12-votes-you-can-swing",
    kind: "minor",
    date: "2026-12-22",
    banners: [
      {
        title: "Votes you can swing",
        items: [
          "The race for Mayor of London on 5 May 2016 and the EU referendum on 23 June 2016 are real votes now. Left alone, they go as they really did.",
          "What you do moves them. Do it in the chat with your Advisor or write it as an Action. The better known you are, the more it counts.",
          "The Timeline shows where each side stands, what you did and how long is left.",
          "Time stops on the day of a vote, so you see the result before you go on.",
          "What you change stays changed. If Remain wins, David Cameron stays Prime Minister and Theresa May never takes over.",
          "It works in a Fate: London 6.6 game you have already started, for any vote still to come.",
        ],
      },
    ],
  },
  {
    // storyMarch.js, frontTurn.js, territoryTransferScope.js, answerImpactOps.js; the 6.6 scenario's Fronts off (BUGS.md B-48,
    // B-50; the one plan, piece 1; HazePURPLEx, 2026-12-22).
    id: "2026-12-actions-take-places",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "What you take is taken",
      items: [
        "Write an Action that takes a city or frees one, and the map now shows it. It used to be refused when the game thought too few troops were near.",
        "Taking one town in a tiny country no longer hands over the whole country.",
        "The old war engine is off in Fate: London, Roboticist 6.6, and the War Room with it. Wars that play out by themselves are on their way.",
        "Already playing? Your game keeps its old wars until you turn off Fronts, under Wars in its Features tab.",
      ],
    }],
  },
  {
    // runtime/sceneDrive.js, sceneBars.js (HazePURPLEx, 2026-12-22).
    id: "2026-12-scene-moves",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "Scenes read what you mean",
      items: [
        "A move you type in a scene is now taken for what you mean, not for one word in it. \"Stop teasing and kiss her\" no longer ends the night.",
        "The buttons still do exactly what they say, and Stop is always a stop.",
        "An ordinary move is no longer too much for her just because the pace is set to intense.",
        "With two or more women, each one's bar goes by what happens to her, and one can stop while the others go on.",
        "When you stop to talk or rest, the bars stay where they were.",
      ],
    }],
  },
  {
    // placeProperty.js, placingProperty.js, lifeOnMap.js, characterScreen.jsx Properties (BUGS.md B-37 to B-40; HazePURPLEx, 2026-12-22).
    id: "2026-12-place-your-property",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "Put your property on the map",
      items: [
        "When you buy a warehouse, tower or island, you click the map where you want it. An island can go out at sea.",
        "Property you already own has \"Place it\" or \"Move\" on its card. Until you place it, it stays off the map instead of sitting on you.",
        "You can buy a place without moving in.",
        "Pick who lives at each property from the people in your life. They show there on the map.",
        "Fixed: owning an island crashed the game when you opened Properties.",
      ],
    }],
  },
  {
    // runtime/lifeThreads.js, storylines.jsx (HazePURPLEx, 2026-12-22).
    id: "2026-12-life-storylines",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "Storylines of your own life",
      items: [
        "What starts in one time skip now carries on in the next: an offer, a grudge, a promise or talk about something you made.",
        "Skips pick your storylines up from where they stand, even months later, and end them when they're settled.",
        "Ignore one and it goes quiet. Nothing bad happens for leaving it.",
        "See them all on your Character screen, under You, on the new Storylines page. Let one go there or by telling your Advisor.",
      ],
    }],
  },
  {
    // atlas/host/mount.js, World.jsx maxTileCacheZoomLevels (HazePURPLEx, 2026-12-22).
    id: "2026-12-atlas-zoom",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "Smoother zooming in the Atlas",
      items: [
        "Zooming out quickly no longer turns countries dark blue while the map loads.",
        "The map remembers where you have been, so countries no longer load again in blocks each time.",
        "It also stops loading the satellite map hidden underneath, so streets have less to wait for.",
      ],
    }],
  },
  {
    // lifeSkipText.js, lifeOrderLevers.js (HazePURPLEx, 2026-12-22).
    id: "2026-12-lighter-action-skips",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "Lighter time skips",
      items: [
        "When you play one person, a time skip with Actions no longer sends your AI the rules for running a country.",
        "It reads about a quarter less, so those skips cost less.",
        "Launches, strikes, buildings, land, armies, wars and new governments you order still happen as you wrote them.",
      ],
    }],
  },
  {
    // ruleSections.js turnAbout `hisLife` (BUGS.md B-30; HazePURPLEx, 2026-12-22).
    id: "2026-12-focused-advisor",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "An Advisor that stays on the subject",
      items: [
        "In a one-person game, world news no longer makes the Advisor's AI read long rules you never brought up.",
        "The full rules on someone still come when you name them, or when something happens with them in your own life.",
        "Many Advisor messages send your AI less to read. Time skips are the same as before.",
      ],
    }],
  },
  {
    // advisorProposals.js isLastingLine, character.js paidOnce, main.jsx record check (BUGS.md B-35), advisorProposals.js [ONLY ASKED] (B-41; HazePURPLEx, 2026-12-22).
    id: "2026-12-paid-once",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "Pay once, and get what you paid for",
      items: [
        "What you tell the Advisor you do goes through, even if you add \"don't\", \"if\" or a question. Only what you were just asking about waits for your \"do it\".",
        "Asking the Advisor if you should buy something no longer moves any money. It all waits for your \"do it\".",
        "Fixed: one purchase could be charged twice.",
        "When the Advisor turns something down, it's no longer saved as if it had happened.",
        "You can paste a message in quotation marks and it still counts as your own words.",
      ],
    }],
  },
  {
    // Strikes of a one-person game (BUGS.md B-33, B-34, B-36): strikes.js, strikePlaces.js, markerFamily.js.
    id: "2026-12-every-strike-seen",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "Every strike is seen",
      items: [
        "A strike your Action orders is always drawn on the map, even when the story does not say where it was launched from.",
        "Lasers, missiles and bombs cross the map to their target. They used to go off on the spot when you owned the place they hit.",
        "Bombing runs and paratroopers you order are drawn too, in a game where you play one person.",
        "A big event can show up to sixteen strikes. The last ones used to be left out after eight.",
        "A launch site you build stands on the ground. It is no longer put into orbit by a rocket you never launched.",
      ],
    }],
  },
  {
    // Lasting public changes (runtime/worldChanges.js): a life-sim skip's tagged reports and adopted inventions.
    id: "2026-12-world-changes",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "What changed at home",
      items: [
        "Time skips now remember lasting public changes at home, like a new rail line opening or closing, long after the headline.",
        "Your inventions that your country has adopted are remembered the same way.",
        "Say World changes to your chief Advisor to see the list.",
      ],
    }],
  },
  {
    id: "2026-12-living-atlas",
    kind: "major",
    date: "2026-12-22",
    banners: [{
      theme: "livingAtlas",
      title: "Living Atlas",
      lead: "On the flat political map, press Atlas beside the map modes to try it. Press it again for your usual map.",
      sections: [
        { heading: "A sharper world", icon: "palette", items: ["Countries in deeper colours, with real mountains, sea depths and coasts that stay sharp as you zoom in."] },
        { heading: "Streets anywhere", icon: "map", items: ["Zoom in anywhere in the world to see its real streets, parks, railways and buildings.", "Streets come over the internet as you look. If you're offline, you still have the world map."] },
        { heading: "Find your way home", icon: "people", items: ["Your home, people and places show on the streets wherever the game knows the spot. Your choice stays with this game on this device."] },
      ],
    }],
  },
  {
    // lifeOnMap.js, lifeLayerStyle.js, Roboticist 6.6 (HazePURPLEx, 2026-12-22).
    id: "2026-12-people-on-the-map",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "People stand where they are",
      items: [
        "The people in your life now stand in their own part of the city, not in one ring around you.",
        "People a few streets apart share a number until you zoom in. Click it to part them.",
        "Names move to a clear side, so they no longer cover another icon.",
        "New 6.6 games: you start on the map in Hackney, and each woman is in her own district.",
      ],
    }],
  },
  {
    // advisorProposals.js homeOfLine, character.js withHomeNamed, advisorFiling.js homeMove (BUGS.md B-27; HazePURPLEx, 2026-12-22).
    id: "2026-12-moving-home",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "Moving home",
      items: [
        "Asking the Advisor \"Could I move into the flat?\" no longer moves you. Say \"do it\" when you want to go.",
        "When you move into a home you own, your diary and your Properties tab now always agree on where you live.",
        "Fixed: in some games the Advisor refused to move you into a home you already owned.",
      ],
    }],
  },
  {
    // character.js regularEvery, household.js night remove, companyManagement.js, MapModeSelector.jsx (BUGS.md B-22, B-24, B-25 and B-26; HazePURPLEx, 2026-12-22).
    id: "2026-12-regular-nights-managers",
    kind: "minor",
    date: "2026-12-22",
    banners: [{
      title: "Regular money, managers and small fixes",
      items: [
        "Regular money can come every 2 weeks, 3 months or 6 months. It was paid every month before.",
        "Tell your Advisor to take a night out of the log and it's gone, with her count put right.",
        "A manager lets go of people it hired before the company runs out of money. Anyone you hired stays.",
        "Your company page only blames cash when there's less than a week of bills in the bank.",
        "A deal paid into your company says so, and the top bar shows today's date.",
        "The map buttons no longer slide under search when the Advisor is open.",
      ],
    }],
  },
  {
    // jumpSegments.js, hisActionLines.js, hisActionFiling.js, Roboticist 6.6 (BUGS.md B-16, B-17, B-19, B-23; HazePURPLEx, 2026-12-21).
    id: "2026-12-actions-once",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Your Actions happen once",
      items: [
        "Fixed: an Action that had already happened could happen again at the next time skip.",
        "An Action that passes, changes or repeals a law now makes it law, even when you play one person.",
        "In a very long time skip, an Action you dated for later now happens on its day.",
        "New 6.6 games: real-world events no longer end with a note meant for the AI.",
      ],
    }],
  },
  {
    // hisActionLines.js, companyManagement.js, deals.js scheduleOf, time.jsx (BUGS.md B-6, B-11 to B-15, B-18, B-20; HazePURPLEx, 2026-12-21).
    id: "2026-12-actions-in-records",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Your Actions change your records",
      items: [
        "An Action now changes your records as well as the story: a girlfriend or wife, a signed deal, money you win, people you hire, a child, a power, a new app.",
        "A manager now counts what your company earns, so a rich company hires the staff it needs.",
        "A deal paid every 3 months, every 2 weeks or every half year is now paid on that schedule.",
        "When a time skip fails, the message and its Retry button are now at the top of the Timeline panel.",
      ],
    }],
  },
  {
    // press.js, investors.js publicPart, phoneChats.js isHisPerson (BUGS.md B-7, B-8, B-9 and B-21; HazePURPLEx, 2026-12-21).
    id: "2026-12-press-shares-friends",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Your press officer and your shares",
      items: [
        "Turn an interview down and it's off, even if your press officer already said yes.",
        "If you can't pay your press officer and they leave, your summary after the time skip says so.",
        "Their salary now counts in what goes out each year, so you're warned in time.",
        "Buying your company's shares back never takes the ones you gave someone or sold to an investor.",
        "Putting a company on the stock market now shrinks everyone's part alike when the company gets the money.",
        "A friend called Georgia, Jordan or Chad texts you as herself or himself, not as the country.",
      ],
    }],
  },
  {
    // skipNights.js (HazePURPLEx, 2026-12-21).
    id: "2026-12-skip-nights",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Nights during a time skip count",
      items: [
        "When a time skip has you spend the night with a woman you've been with before, it now goes in the night log.",
        "Dick's numbers, his regular and his mood keep up with it. His stage still goes by the scenes you play.",
        "A first night with someone still waits for its own scene.",
      ],
    }],
  },
  {
    // ventures.js withAiStaff, workBoost, launchCrowd, staffOrder (BUGS.md B-1, B-2, B-3 and B-5; HazePURPLEx, 2026-12-21).
    id: "2026-12-ventures-grow",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Your ventures grow again",
      items: [
        "When JAX or another AI runs an app or an online business, it now does the work of the staff it replaces. The app grows faster and no orders are lost.",
        "An app your manager runs grows by itself again, as fast as it used to. When it reaches quality 90, a crowd of new users arrives once.",
        "An Action to hire staff or change marketing now happens as you wrote it, even with a CEO or JAX in charge.",
        "Staff you hire with an Action stay. Your manager won't let them go.",
      ],
    }],
  },
  {
    // press.js pressOfficer (HazePURPLEx, 2026-12-21).
    id: "2026-12-press-officer",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Hire a press officer",
      items: [
        "Hire a press officer on the Press tab, or ask your Advisor to hire one. They are paid from your Fortune.",
        "They say yes to every interview and invitation for you, and pitch an outlet for you at each time skip.",
        "Journalists go to them, not to you, on event cards too. You can still give an interview or go to an event yourself.",
      ],
    }],
  },
  {
    // circle.js STAGES "known", between met and talking (HazePURPLEx, 2026-12-21).
    id: "2026-12-people-known",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "People you know",
      items: [
        "People has a new stage between Met and Talking: Known.",
        "Use it for someone you know but aren't in touch with, such as a neighbour, a colleague or an old friend from school.",
        "Once you and they text each other, they move on to Talking.",
        "Fixed: letters from a council or an office no longer arrive as texts from your country, and your country no longer appears in People.",
      ],
    }],
  },
  {
    id: "2026-12-company-week",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Your company at the end of the week",
      items: [
        "Set hiring and marketing limits for your manager. See what needs your approval.",
        "See how many customers joined, how many pay and what changed your bank balance.",
        "Check who will own what before accepting an investment. Refuse it once on either screen.",
        "A company with an investment offer open can still come to you with other deals.",
        "One-off payments happen once. A deal with no payment schedule waits for clarification.",
        "A holding company is now worth its share of every company under it. Your totals and your wealth count each company once.",
        "Shares sold in a company under a holding are the holding's, and so is the money.",
      ],
    }],
  },
  {
    // householdFiling.js unlabelRecordLines; deals.js applyDealOps order and onPayroll (HazePURPLEx's 6.6 save).
    id: "2026-12-advisor-records-kept",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Your Advisor's records are kept",
      items: [
        "Fixed: when the Advisor put a label such as \"Filed:\" in front of a record, nothing in it was saved. It is saved now.",
        "Fixed: terms agreed in the same reply that signed a deal were lost. They are kept now.",
        "Someone on your company's payroll is paid there only, never a second time through a deal.",
      ],
    }],
  },
  {
    // An answered event card can be put away (runtime/nativeEvents/host/dismissed.js).
    id: "2026-12-event-cards-close",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Close event cards you've answered",
      items: [
        "An event card you have answered, or that passed, now has an × in its corner to hide it.",
        "What you chose is still kept: only the card goes.",
        "Cards still waiting for your choice stay until you answer them.",
      ],
    }],
  },
  {
    // Every Action happens as written (runtime/difficulty.js, AI/promptContext.js buildHappenedOrdersBlock, AI/advisorRequestModes.js).
    id: "2026-12-actions-as-written",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Your Actions happen as you write them",
      items: [
        "Anything you queue as an Action now happens exactly as you wrote it at the next time skip, figures and all, in every scenario and at every difficulty.",
        "The Advisor's Action tab drafts it from your own words, and no longer swaps your numbers for the game's records.",
        "If an Action says your app gains 25,000 users, it gains 25,000 users.",
        "To try something and let the world decide how it goes, say it in Chat instead.",
        "Fixed: some of the game's own rules, and Roboticist 6.6, still told the AI that an Action could fail. None does now.",
      ],
    }],
  },
  {
    // An untitled time-skip event takes its title from its description (Game/AI/gameplaySchemas.js withEventTitles).
    id: "2026-12-skip-event-titles",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Fewer time skips asked twice",
      items: [
        "When the AI writes an event in a time skip but forgets its headline, the headline is now taken from what the event says.",
        "Before, the whole skip was sent back to be written again, which took longer and used another request.",
      ],
    }],
  },
  {
    // Phone texts no longer thrown away for an empty field left out (Game/AI/gameplaySchemas.js withPhoneTextDefaults).
    id: "2026-12-phone-texts-arrive",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Texts reach your phone again",
      items: [
        "With some AI models, every text to your phone was thrown away before you saw it, and you got nothing.",
        "A text now arrives even when the AI leaves out a detail that has nothing to say, like a plan when there is none.",
        "Replies to the texts you send come through the same way.",
      ],
    }],
  },
  {
    // Answered event cards clear after the next time skip (runtime/nativeEvents/host/session.js nativeEventCards).
    id: "2026-12-event-cards-tidy",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Event cards tidy themselves",
      items: [
        "An event card you have answered now stays only for the rest of that day, and is gone after your next time skip.",
        "Cards still waiting for your choice stay until you answer them.",
        "What you chose is still kept: only the card goes.",
      ],
    }],
  },
  {
    // How people take his powers (runtime/powersInPlay.js powerReactionsText).
    id: "2026-12-people-take-your-powers",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "How people take your powers",
      items: [
        "People who see your powers at work, or learn your secret, now react as people really would: most are drawn in, some are awed and think you a god, a few are scared.",
        "Some reach out like groupies, texting to offer themselves, and powerful women seek you out.",
        "Now and then someone sees a weapon: they want revenge on an ex or a rival, protection, or a favour.",
        "Nobody starts a cult on their own: founding one is yours to do.",
      ],
    }],
  },
  {
    // Dick on his own (runtime/dicksBook.js bookBlock): flirting with her pussy uninvited in ordinary conversation.
    id: "2026-12-dick-on-his-own",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Dick has a mind of his own",
      items: [
        "In ordinary conversations, Dick now and then rings the pussy of a woman you are talking to without being asked, and the two flirt between your lines.",
        "He plays wingman with terrible advice, heckles you mid-sentence and comes back with gossip: whether she is into you, what she has been daydreaming about.",
        "It is only talk: she hears none of it, and it never changes what she says or does.",
      ],
    }],
  },
  {
    // Fate: London, Roboticist 6.6 (build_roboticist_66.py): the scenario's words brought into line with the game.
    id: "2026-12-roboticist-6-6",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Fate: London, Roboticist 6.6",
      items: [
        "Magnetism now says what it does: people are drawn to you, many want you, and it quietly sways what they decide.",
        "Dick's Long Distance now plays as a dirty phone call about what he is going to do to her.",
        "Start a new game on 6.6 to get it. In a game already under way, Magnetism keeps its old words unless you edit them on your Character sheet.",
      ],
    }],
  },
  {
    id: "2026-12-skip-reply-recovery",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Fewer repeat requests during time skips",
      items: [
        "Sometimes the AI repeats a label in an otherwise complete reply.",
        "The game can now read that reply even when the AI spreads it over several lines.",
        "If the reply passes the usual checks, your skip finishes without waiting for a rewrite.",
      ],
    }],
  },
  {
    id: "2026-12-research-orders",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Give your Advisor a research goal",
      items: [
        "Ask your Advisor to continue research on a technology in Science. Your team works through what it needs first and stops when it reaches the goal.",
        "Name a field instead to keep your labs working as new projects become available.",
        "Say “Build an advanced AI for research” to put a new AI to work as soon as it’s ready.",
        "Ask “What are my standing orders?” to check progress, or revoke an order in the planner.",
      ],
    }],
  },
  {
    id: "2026-12-event-cards",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Event cards",
      items: [
        "In the Roboticist game, look for private cards in the Advisor and on the timeline after a time skip.",
        "Choose a button to book a test or leave it for later. Your choice is saved in both views.",
        "You can turn Event cards off under Personal screens in game setup.",
      ],
    }],
  },
  {
    // How people take him (runtime/powersInPlay.js presenceText) and the due powers in turn (powersDue).
    id: "2026-12-people-notice-you",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "People notice you",
      items: [
        "Your looks and the powers that show in your company, like Magnetism and a mind like yours, now come through in every conversation, and people say so.",
        "Many are drawn to you and show it in their own way, and it quietly sways what they decide: doors open, rules bend, people say yes.",
        "There is another side, as there is for the most beautiful people: now and then you are looked at instead of listened to, underestimated or resented.",
        "The people you find striking, an 8, 9 or 10 on their card, catch your eye, and Dick says so.",
        "Time skips show it too, and your always-on powers now take turns to matter.",
      ],
    }],
  },
  {
    // Dick's calls (runtime/dicksBook.js callBlock, CALL >): dirty talk, not a business deal (HazePURPLEx, 2026-12-21).
    id: "2026-12-dick-calls",
    kind: "minor",
    date: "2026-12-21",
    banners: [{
      title: "Dick's calls",
      items: [
        "When Dick rings a woman's pussy from his page, the two now talk dirty about exactly what he is going to do to her, built on what she likes and on your nights together.",
        "Each one answers in a voice of her own, the same voice every time, and picks up where your last call left off.",
        "His page now keeps his calls: what he promised, what she begged for and her best line. \"Make good on it\" takes you straight to the scene.",
        "She never knows about the call, and in person she still decides everything.",
      ],
    }],
  },
  {
    id: "2026-12-events-sharper",
    kind: "minor",
    date: "2026-12-20",
    banners: [{
      title: "Sharper events",
      items: [
        "Something you mark as \"It happened\" in Actions, or paste with its [EVENT SUMMARY] tag, now keeps your own words as its event, and the time skip spends its writing on what followed and what you didn't see.",
        "Events about what you did or ordered now always say where they happened, so they can be found on the map.",
        "A country named in an event is now placed in its main body of land: the United States is no longer put off the coast of Morocco.",
      ],
    }],
  },
  {
    id: "2026-12-diary-travel",
    kind: "minor",
    date: "2026-12-20",
    banners: [{
      title: "Keeping your diary in sync",
      items: [
        "When you skip ahead again, plans you kept on the day you stopped now appear in your diary.",
        "If you were away that day, your diary marks the plans you missed.",
        "Long skips now count travel in monthly summaries and leave nights away out of household totals.",
      ],
    }],
  },
  {
    id: "2026-12-politics-records-follow",
    kind: "minor",
    date: "2026-12-20",
    banners: [{
      title: "Politics keeps up with the story",
      items: [
        "When a time skip's story changes who leads a country, its government or a party, the change is now recorded far more reliably, in nation games and when you play as one person.",
        "When you play as one person, time skips are now shown exactly how to record each political change, as nation games always were, so far fewer are thrown away.",
        "One wrong seat count in a report no longer throws away the government change beside it.",
        "Under a report whose political changes were not all recorded, you can now record who holds an office yourself: the country, the office and the name.",
      ],
    }],
  },
  {
    id: "2026-12-roboticist-blue-gold",
    kind: "minor",
    date: "2026-12-20",
    banners: [{
      title: "The Emperor has arrived",
      items: [
        "In Fate: London, Roboticist 6.5, the storm over Waterloo Bridge carries your hero up into the sky and strikes him with a hundred bolts of blue and gold lightning, live on national television.",
        "In the glare his face can't be made out on any footage.",
        "When the bolts stop he hangs above the river, still wrapped in lightning, and tells all London: \"THE EMPEROR HAS ARRIVED.\"",
        "Your game starts from that moment, with every camera on him: stay and face them, or vanish.",
        "The Emperor is a secret identity on your sheet: what he does and the fame of it are the Emperor's, and your own name stays out of it until someone links the two.",
        "His Lightning power is blue and gold too, so the world can tell the bolt is his.",
      ],
    }],
  },
  {
    id: "2026-12-roboticist-lightning",
    kind: "minor",
    date: "2026-12-20",
    banners: [{
      title: "Lightning",
      items: [
        "Fate: London, Roboticist 6.4 gives your hero a new power of the First Ring: Lightning.",
        "Chain Lightning leaps from one target to the next, as many as you choose, and passes over anyone you mean to spare.",
        "Lightning Strike calls a bolt down from the sky onto anything you can see, from one man to a building, as hard as you want it.",
      ],
    }],
  },
  {
    id: "2026-12-roboticist-elections",
    kind: "minor",
    date: "2026-12-20",
    banners: [{
      title: "Elections come round in Fate: London",
      items: [
        "Fate: London, Roboticist 6.3 knows when the next national election falls in 27 countries, as it stood on New Year's Day 2016: Britain, the United States, France, Germany, Russia, Japan and more.",
        "When one falls due during a time skip, the skip plays it out as an event, records the result and sets when the next one is.",
        "One a skip leaves unheld is raised again in the next, so none is quietly forgotten.",
        "Fate: London no longer calls your hero by a stock name in two of his descriptions: it is always your own character, whatever you named him.",
        "When a time skip's story replaces a leader, whether a prime minister killed, a president resigning or a party choosing someone new, the Politics tab now shows who holds the office, even when you play as one person.",
      ],
    }],
  },
  {
    id: "2026-12-no-spoilers-at-home",
    kind: "minor",
    date: "2026-12-20",
    banners: [{
      title: "No spoilers on your sheet",
      items: [
        "The top of your character sheet no longer gives away a move: until you have read the events of the time skip that moved you, it shows the home you knew.",
        "Once you have read them, it shows where you live now.",
        "Anything you buy by typing it yourself is charged once, however your Advisor repeats it back to you.",
        "The list of what changed shows your money in your own currency, not always in dollars.",
        "When you play as one person, your Rostra account starts with the following your own fame earns, not a national leader's millions; one that started wrongly is corrected.",
      ],
    }],
  },
  {
    id: "2026-12-politics-at-home",
    kind: "minor",
    date: "2026-12-20",
    banners: [{
      title: "Politics at home",
      items: [
        "Open Politics on your character sheet to follow parties, careers, elections and legislation.",
        "Ask your Advisor who governs your home country and which parties are on record.",
        "In a one-person game, Laws shows your home country’s laws when your home is known.",
        "Earlier laws under your own name stay available for reference. A personal order cannot proclaim a national law.",
        "In Hackney, ask your Advisor to stand for council. Confirm eligibility separately before committing to a campaign.",
        "Your Advisor knows each campaign's deadlines, polling day and spending limit. \"Go ahead\" confirms a political decision he has put to you, and the rest of his reply is still recorded.",
      ],
    }],
  },
  {
    id: "2026-12-mirrors-three",
    kind: "minor",
    date: "2026-12-20",
    banners: [{
      title: "The Mirrors know you better",
      items: [
        "Once Sophie knows who you are, she understands every one of your private phrases when you text her, not just a few.",
        "Your Advisor now knows every woman Sophie has picked, what each said, and never asks one who said no again.",
        "Once Sophie has left her husband, her news no longer mentions him.",
        "A Mirror can now recognise you by text: say something only the two of you could know and she knows it is you. A riddle or something anyone could have read still gets a stranger's answer.",
        "Fate: London, Roboticist 6.2 gives Seraphina and Valeria pages of their own, with their own secrets, words and texts, and two new Bedroom acts.",
        "Each of the three Mirrors can have a page of her own, in her own colours, beside Sophie's under Women. Each page shows only what her story has, and the cards no longer stretch to match their neighbours.",
      ],
    }],
  },
  {
    id: "2026-12-life-goes-on",
    kind: "minor",
    date: "2026-12-20",
    banners: [{
      title: "The people in your life get on with theirs",
      items: [
        "In a one-person life, the people around you now pursue their own plans while you are away: friends, staff, rivals, the press and the women in your life take real steps of their own.",
        "Only what reaches you waits for your answer, and you still never do anything in a time skip that you did not order.",
        "Your own life gets more room in each time skip, even early in a game when you know few people.",
        "Fate: London, Roboticist 6.1 brings back fuller event writing: longer stories with the people quoted, and a world that answers back.",
      ],
    }],
  },
  {
    id: "2026-12-advisor-keeps-records",
    kind: "minor",
    date: "2026-12-20",
    banners: [{
      title: "Your Advisor keeps your records again",
      items: [
        "Everything you do through your Advisor is written into your records again, orders included: people you meet, nights, gifts, plans and the rest of your household.",
        "Buy something and it appears among your things, with the money taken from your fortune and shown as spent.",
        "Group chats record what they change too, and so do record lines you type yourself.",
        "Anything you start, buy or found is set up whole in the same reply, and anything left half set up is finished in the next one.",
        "A reply written while a time skip is running waits for it before anything is filed, and with \"Check replies for missed records\" on, anything the Advisor forgot to write down is found and filed.",
        "Asking whether you can afford something, or passing on what someone else said, never spends: your Advisor answers, and nothing is bought until you say \"do it\".",
      ],
    }],
  },
  {
    id: "2026-12-your-orders-reach-the-world",
    kind: "minor",
    date: "2026-12-20",
    banners: [{
      title: "In a one-person life, your orders now change the world",
      items: [
        "What you order built now appears: labs, factories and launch sites on the map, and satellites and stations in orbit on the globe.",
        "Rocket launches, the weapons you fire and the forces you raise now play on the map, with their animations.",
        "If you take ground, start a war, hold office or sign with a government by your orders, it is recorded as it would be for any country.",
        "The world's own news in your life still never builds, strikes or starts a war by itself: only your orders do.",
      ],
    }],
  },
  {
    id: "2026-12-world-roundup-kept",
    kind: "minor",
    date: "2026-12-19",
    banners: [{
      title: "The world's news is back on your timeline",
      items: [
        "Each time skip's roundup of world news was being kept off the timeline as a repeat after the first one. It now stays, with the world's stories it tells.",
        "Roundups are now titled by the days they cover, so each one has a headline of its own.",
        "When an event really is kept off as a repeat, the note now says whether it was told word for word or only under a headline already used.",
      ],
    }],
  },
  {
    id: "2026-12-advisor-belongings",
    kind: "minor",
    date: "2026-12-19",
    banners: [{
      title: "Your Advisor keeps track of purchases",
      items: [
        "Ask what a coat costs without buying it, or tell your Advisor to buy it and put it on.",
        "Check the reply to see which requests succeeded and which still need a decision.",
        "A new London life starts with your papers, phone, laptop and an outfit, even if the opening reply is interrupted.",
        "In an older London game, open Recover starting belongings in the Advisor and select the items you missed.",
      ],
    }],
  },
  {
    id: "2026-12-firms-while-you-skip",
    kind: "minor",
    date: "2026-12-19",
    banners: [{
      title: "Your firms keep working while time passes",
      items: [
        "A CEO, or an Advanced or Core AI you put in charge, now launches your robotics firm once its pilot passes and signs its distribution contract during a time skip.",
        "An AI you put in charge of a firm runs its production line unless you chose someone else.",
        "Put a firm on hold to keep those decisions for yourself. A contract you end stays ended.",
        "Time skips now describe what your firms and your research actually did, on the right dates, instead of inventing openings, income or breakthroughs.",
      ],
    }],
  },
  {
    id: "2026-12-autonomous-life",
    kind: "minor",
    date: "2026-12-19",
    banners: [{
      title: "While you were away",
      items: [
        "Friends pursue their ambitions. A partner may suggest a weekend away or a relative may invite you to lunch.",
        "Returned Mirrors can host a fundraiser, spot an acquisition or post protection at a facility you control.",
        "In Household, open Personal life to answer invitations, read private reports or recall protection.",
        "A trusted contact can check a listed company through a private channel. Chapter officers can rotate service duties.",
        "A CEO can bring an expansion forward with help from operations staff or a production AI.",
      ],
    }],
  },
  {
    id: "2026-12-advisor-execution",
    kind: "minor",
    date: "2026-12-19",
    banners: [{
      title: "Several orders in one message",
      items: [
        "Ask your chief Advisor to establish a business and invest £20 million in it in one message.",
        "Ask whether you can afford a robotics business. Funding it through your Advisor starts the factory project.",
        "Your appointed CEO can launch the factory after its pilot passes. A public launch stays a separate calendar booking.",
        "Ask for the best available CEO. The Advisor checks candidates and signed agreements before booking anyone.",
        "Have an available organiser arrange a public launch next month, then move or cancel it in chat.",
      ],
    }],
  },
  {
    id: "2026-12-her-own-turn",
    kind: "major",
    date: "2026-12-19",
    banners: [{
      theme: "herTurn",
      title: "She plays her own turn",
      lead: "In a scene she now decides what to do with your move, from how she feels tonight and what she likes. You both carry a drive from one night to the next.",
      sections: [
        { heading: "Her move", icon: "heart", items: [
          "She can take the lead, start things her own way, slow down, suggest somewhere private or say no. Ask the same thing twice and she answers differently.",
          "The moves beside her change with how she feels, and Stop is always there.",
        ] },
        { heading: "A drive of your own", icon: "flame", items: [
          "Time apart builds desire and a good night settles it. Set yours and hers under Drive. On a quiet evening she may choose to just be with you.",
        ] },
        { heading: "What you bring", icon: "star", items: [
          "Your experience and abilities count while they are switched on. Next time, she remembers what went well, or that you stopped early.",
        ] },
      ],
    }],
  },
  {
    id: "2026-12-private-continuity",
    kind: "minor",
    date: "2026-12-19",
    banners: [{
      title: "What you remember together",
      items: [
        "In Personal life, choose whose mark it is, where it sits and whether the current outfit shows it.",
        "A familiar partner can recognise a detail without knowing its private meaning.",
        "Your next choice can reflect a preferred pace, comfort or a favourite from a previous meeting.",
        "If you both agreed throughout, say so as you end the scene to save the shared memory in one step. You can still review uncertain encounters in Personal life.",
        "A partner can suggest a private meeting or a different day. Join or pass in Personal life.",
        "An invitation alone changes no relationship. A witness needs evidence to learn of an affair.",
      ],
    }],
  },
  {
    id: "2026-12-personal-life",
    kind: "minor",
    date: "2026-12-19",
    banners: [{
      title: "Plans of their own",
      items: [
        "Open Personal life in Household to invite someone or hear their plans.",
        "Returning Mirrors remember your answer. You can sponsor workshop places at the foundation open day.",
        "Track who has seen a tattoo or piercing, share its meaning and review private boundaries and memories.",
        "In Household, open Home to protect family evenings, practise a hobby or follow care through a birth.",
        "Keeping plans can bring you closer. People can notice visible details and remember them next time.",
      ],
    }],
  },
  {
    id: "2026-12-standing-orders-paths",
    kind: "major",
    date: "2026-12-19",
    banners: [{
      theme: "pathOrders",
      title: "Standing orders",
      lead: "Give people you trust a job to do. Advance time and return to the same ledger to see how they handled it.",
      sections: [
        { heading: "Shadow Ledger", icon: "eye", items: [
          "Open a private channel, arrange an audience and secure backing for a chapter. Choose who gets briefed.",
        ] },
        { heading: "Warlord's Ledger", icon: "swords", items: [
          "Send an escort, post guards or secure a holding. Choose a rival to challenge or keep the detail on protection alone.",
        ] },
        { heading: "Household cults", icon: "people", items: [
          "Appoint an officer to welcome volunteers, train members or lead service projects. Quiet months no longer cost devotion.",
        ] },
      ],
    }],
  },
  {
    id: "2026-12-chief-standing-orders",
    kind: "minor",
    date: "2026-12-19",
    banners: [{
      title: "Hand the day-to-day to your chief",
      items: [
        "Tell your chief to keep your evenings free, have someone organise an event or let your research team carry on, all in one message.",
        "Invite someone for a day and ask for a reminder. Move it or cancel it later by saying \"move it to Saturday\" or \"cancel it\".",
        "People answer right away, based on how well they know you and whether they are free. Someone who is busy suggests another time.",
        "Ask \"What did I miss?\" after a time skip for what happened on your orders, with dates.",
        "Your standing orders appear under your calendar, where you can cancel them or record someone's answer.",
        "Talking about a plan no longer changes anything. Your chief holds the changes until you say \"do it\".",
      ],
    }, {
      title: "AIs with real jobs",
      items: [
        "Give each AI a specialty. A finance, management or engineering AI that runs a company works as its director, better than any person.",
        "Choose what each AI may do, and pause it at any time. Work handed to a paused AI stops.",
        "An AI on research and what you already know speed your research: the Workshop shows the earlier finish date.",
        "Tell your chief to develop your AI and it reaches the next tier on its own.",
        "If your character knows the future, research goes faster, new businesses get a head start and you can see which sectors will rise.",
        "Tell your chief \"put Atlas on research\" or \"pause Atlas\", using your AI's name.",
      ],
    }, {
      title: "Start any business",
      items: [
        "Start a business of any kind from one button above your portfolio, including the robotics manufacturer.",
        "Own it yourself or through a company, choose the starting cash, who runs it and its strategy.",
        "Each company shows its cash, last result, bottleneck and one recommendation.",
        "Protect cash and set how much a manager may spend. Larger projects wait for your approval.",
        "Cautious and ambitious CEOs now act differently when demand drops.",
        "Move an existing business under a company. Its customers, staff and history stay the same.",
      ],
    }, {
      title: "A wider stock market",
      items: [
        "Search listed companies by name, ticker, sector or city on the Ventures tab, or ask your chief.",
        "Twelve sectors with four companies each. Prices follow each company's earnings, debt and sector, and say why they moved.",
        "Take a stake in any company: 10% gets you a board seat, and 25% lets you set its dividend.",
        "Make a takeover offer. If the board accepts, the company becomes yours and earns into its own account.",
        "Give your chief or one of your AIs a trading budget. It buys and sells at every time skip and keeps your account above the amount you set.",
        "Prices are simulated and labelled as such. Your existing holdings and trades are unchanged.",
      ],
    }],
  },
  {
    id: "2026-12-mirror-continuity",
    kind: "minor",
    date: "2026-12-19",
    banners: [{
      title: "Mirrors and automatic time skips",
      items: [
        "Mirrors who return can text you about a public gift, overdue bills or an active rival.",
        "Private savings carry over between short skips without rounding each day separately.",
        "Automatic skips keep projected battles and project results out of the story until the stopping date is known.",
      ],
    }],
  },
  {
    id: "2026-12-chief-local-orders",
    kind: "minor",
    date: "2026-12-19",
    banners: [{
      title: "Direct orders for your chief",
      items: [
        "Ask what might happen without changing your records. Review proposals before putting them into effect.",
        "Tell your chief to fund a company, launch a venture or add a plan to your calendar.",
        "Assign or replace a payroll manager and ask for a report to see what was paid.",
        "Offer an executive a contract, sign after they agree and choose when to replace a director.",
        "Ask your chief to launch a pilot-ready factory, trade listed shares or show your portfolio.",
        "Ask for your balance or recent receipts without waiting for an AI reply.",
        "If part of an order succeeds, type Retry to try the unfinished steps again this turn.",
      ],
    }],
  },
  {
    id: "2026-12-advisor-reliability",
    kind: "minor",
    date: "2026-12-18",
    banners: [{
      title: "Reliable Advisor orders",
      items: [
        "Ask the chief or a minister to draft an Action, or begin with /action, to get an order for your review.",
        "A declined Action request now makes clear that no order was queued.",
        "Automatic Project changes are refused if the campaign or turn has changed while the Advisor was writing.",
      ],
    }],
  },
  {
    id: "2026-12-timeskip-storyline",
    kind: "minor",
    date: "2026-12-18",
    banners: [{
      title: "Fewer retries during time skips",
      items: [
        "A repeated field name could make the game ask for the same week twice.",
        "The game can now read that answer when the rest is complete.",
        "The events still go through the usual checks.",
      ],
    }],
  },
  {
    id: "2026-12-mirror-records",
    kind: "minor",
    date: "2026-12-18",
    banners: [{
      title: "Advisor records and Mirrors",
      items: [
        "The Advisor can file a ledger or Mirror update on its own.",
        "A new Mirror date now sticks even when nothing else changes.",
        "Rejected entries in the Book and Three Forms no longer count as edits.",
      ],
    }],
  },
  {
    id: "2026-12-personal-paths",
    kind: "minor",
    date: "2026-12-18",
    banners: [{
      title: "More paths for personal games",
      items: [
        "Trading AIs now pay you even before you open your first venture.",
        "Scenarios can track up to 25 personal stats.",
        "Your Advisor and time skips can offer opportunities based on skills, discoveries and active ventures when a scenario provides them.",
      ],
    }],
  },
  {
    id: "2026-12-advisor-orders",
    kind: "minor",
    date: "2026-12-18",
    banners: [{
      title: "Advisor orders and time skips",
      items: [
        "JAX can now manage your AIs even when that is his only order. A full roster keeps its existing assignments.",
        "An app that reaches 90 quality during a time skip keeps its launch bonus for the next skip unless the audience total already includes it.",
        "Personal stats now recover at the same pace whether you skip a week at a time or a whole season.",
        "Choosing a different starting country clears the old town from your schedule.",
      ],
    }],
  },
  {
    // AI tiers, command chain and real work (runtime/ais.js): HazePURPLEx, 2026-12-18.
    id: "2026-12-ai-tiers",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "AIs that run your empire",
      items: [
        "AIs now come in four tiers: Minor, Medium, Advanced and Core, each ten times as able as the one below.",
        "A Medium runs up to 20 Minor, an Advanced up to 5 Medium, a Core up to 5 Advanced. Without enough above them, the rest sit idle.",
        "New jobs: run everything like JAX, or run a company or a role in it. An AI running your ventures makes them grow as fast as work can.",
        "Trading AIs now earn real money at every time skip. No machine is needed to run any of them.",
        "An AI running a company works every venture that company owns.",
        "JAX can build and manage them for you: tell him something like \"build 100 Minor AIs and put them on Z-ed support\".",
        "Fixed: the dropdowns on your AIs and suits now keep what you pick, and a new AI starts as Advanced, so it is at work straight away.",
        "A venture run by an AI lets its human staff go and pays no wages, unless it is a place people visit.",
        "An app or product of 90 quality or more now draws a launch crowd at once: about 86,000 at 90, 264,000 at 95 and 808,000 at 100. One already out gets it at the next time skip.",
        "On a venture, Minor and Medium AIs make it grow twice as fast, Advanced three times and Core five times. Advanced and Core raise its quality every week, a Core all the way to 100, and any AI covers its staff, except at places people visit.",
      ],
    }],
  },
  {
    // AIs with tiers, agents and one job each (runtime/ais.js, GameUI/ais.jsx): HazePURPLEx, 2026-12-18.
    id: "2026-12-ais",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Build AIs and put them to work",
      items: [
        "The Workshop now has Your AIs: build one, name it and say what it is good at.",
        "Each has a tier, Minor, Standard or Advanced, and the number of agents it runs under it.",
        "Give it a machine you built to run on, and a job: running a venture, research, trading or anything else.",
        "An AI running a venture makes it grow as if you worked on it every day, and the story knows what each one does.",
      ],
    }],
  },
  {
    // Suits with a Workshop upgrade in each part (runtime/suits.js, GameUI/suits.jsx): HazePURPLEx, 2026-12-18.
    id: "2026-12-suits",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Suits of armour",
      items: [
        "Your Possessions now have Suits: make as many as you like, Mark 1, Mark 2 and on, and rename them.",
        "Each suit has a slot for the helmet, chest, both arms, hands, legs, back and power core.",
        "Fit any slot with something you built in the Workshop. The suit does exactly what its upgrades do.",
        "Put one on and the story knows you are wearing it, and what it can do.",
      ],
    }],
  },
  {
    // Interviews played in the chat like nights (press.jsx, press.js): HazePURPLEx, 2026-12-18.
    id: "2026-12-play-interviews",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Play your interviews yourself",
      items: [
        "An interview you said yes to now has a Play the interview button when its day comes.",
        "It opens the Advisor's chat with the interviewer asking the questions, and you answer as you like.",
        "The next time skip then runs what you said, and tells only what came of it.",
      ],
    }],
  },
  {
    // Venture notes add up (runtime/ventures.js withNote): HazePURPLEx, 2026-12-18.
    id: "2026-12-venture-notes",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Ventures keep every note",
      items: [
        "A note you or the Advisor add to a venture now goes under the ones before it, instead of replacing them.",
        "Each note is its own line on the card, with room for many more.",
        "Edit shows them all, one per line, so you can change or remove any of them.",
      ],
    }],
  },
  {
    // Game-pushed scene bars (runtime/sceneBars.js), depth, Cancel scene, End scene always ends, Intense by default, the old-partner name fix: HazePURPLEx, 2026-12-18.
    id: "2026-12-scene-bars",
    kind: "minor",
    date: "2026-12-18",
    banners: [{
      title: "Scenes: bars that climb, a how-deep bar and a Cancel button",
      items: [
        "The game now pushes both pleasure bars up every beat. Going deeper, Intense, Fuck harder, The Creamer and The Grip make her come faster, and once you have finished she climbs faster still.",
        "Her band, how attractive you find her and your Virgin Phase change how fast you come.",
        "A How deep bar shows how deep you are each beat, up to what she can take tonight.",
        "Scenes start on Intense, and each beat is more explicit and close up.",
        "New Cancel scene button closes a scene with nothing filed, and End scene now always ends it, even when the write-up fails.",
        "Fixed: a scene opened from the chat could show the woman from your last night instead of the one you are with.",
      ],
    }],
  },
  {
    // Three fixes for the scene screen.
    id: "2026-12-scene-harder",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Scenes: harder, rougher, and only he hears the voices",
      items: [
        "New Fuck harder and Fuck rough buttons beside Hold back send it as your move in one tap.",
        "Your inner voices are heard by you alone in a scene: a woman never hears or answers them unless you switch on a power that lets her.",
        "Each beat now spends most of its words on what you both do, and moves things on, with the talk alongside it.",
        "After you end a scene, talking with her afterwards stays in the chat: the scene screen is offered with a button instead of opening again by itself.",
      ],
    }],
  },
  {
    // Shares he gives someone, by name, out of his own stake (investors.js giveShares, Corporation page): "how do i give shares to people"; "yeah build it" (HazePURPLEx, 2026-12-18).
    id: "2026-12-give-shares",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Give shares in your companies",
      items: [
        "Give someone a part of one of your companies: Give shares on its card on the Corporation page, or ask your Advisor.",
        "It comes out of your own part, and they show by name on its shareholders bar.",
        "No money changes hands, and nothing is paid to them for it. Take the shares back at any time.",
      ],
    }],
  },
  {
    // His age in words beside the figure, and a birth day near it said to be the day of the month (character.js bornText): "i SUSPECT because it says 18 born 19 March 1997 the AI confuses him for 19" (HazePURPLEx, 2026-12-18).
    id: "2026-12-his-age-plain",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Your age, said plainly",
      items: [
        "The AI is now given your age in words as well as numbers, every time it writes about you.",
        "When the day you were born is close to your age (born on the 19th, aged 18), it is told plainly which number is which.",
        "That should stop stories and replies calling you a year older than you are.",
      ],
    }],
  },
  {
    // Fixes from HazePURPLEx's save review of 2026-12-18: misplaced skip fields kept, retold headlines filed away, typed record lines filed, skips hire nobody unasked, accounts are not ventures, open offers not retold, Rostra post text as a list joined.
    id: "2026-12-save-review-fixes",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Fixes from a played game",
      items: [
        "Record lines you type in the chat yourself are now filed, just like the Advisor's.",
        "A time skip no longer brings back an event under the same headline it already told, a week later.",
        "Who knew about a private event, and whether it was your doing, is no longer lost when the AI writes it in the wrong place. Deal and rival updates written there are filed too.",
        "Time skips no longer make anyone a director of your companies, or put them on your payroll, unless you hired them.",
        "An investor's offer still waiting for your answer is no longer told again as a new offer. Your social media accounts never turn into a business.",
      ],
    }],
  },
  {
    // A company's social media manager posts on his chosen accounts after every skip, and each company has a Rostra account (socialManager.js): "let it be automaticaly and i shouldnt need to approve that defeats the purpose and just about company and personal accounts" (HazePURPLEx, 2026-12-18).
    id: "2026-12-social-media-manager",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "A social media manager",
      items: [
        "Hire a social media manager at one of your companies, on the Corporation page or by telling your Advisor. Pay them from the company's account and rate them 1 to 5.",
        "Tick the accounts they run: your own, your companies' and your apps'. Never your secret identities.",
        "Pick how often they post and their tone. Their posts go straight out as yours after every time skip, and a better manager's posts do better.",
        "Each of your companies now has its own official account on Rostra, which you can post from too.",
      ],
    }],
  },
  {
    // Press already out is told to every skip as settled, and a piece the story runs is kept (press.js): "again the next sim its just posted this" (HazePURPLEx, 2026-12-18).
    id: "2026-12-already-in-print",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "No more reruns in the papers",
      items: [
        "When a paper, site or channel runs a piece about you, the game now keeps it on your Press page, even if you never arranged it there.",
        "Every time skip is told what has already run, so the same interview is not printed again, or suddenly pulled weeks later.",
      ],
    }],
  },
  {
    // A plan he has played already, marked done from the skip's question (schedule.js withPlanDone): "I've had the meeting" (HazePURPLEx, 2026-12-18).
    id: "2026-12-had-it",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Plans you've already played",
      items: [
        "When a time skip asks about a plan you've already played out in the chat, press I've had it. It's marked done and your skip goes on.",
        "The Advisor is meant to mark a plan done once you've played it, but sometimes misses it. This button saves you removing it by hand.",
      ],
    }],
  },
  {
    // The Corporation page's empire card, company tree and shareholders (corporation.js): "Yeah do 1-2-3 first" (HazePURPLEx, 2026-12-17).
    id: "2026-12-empire-at-a-glance",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Your empire at a glance",
      items: [
        "The Corporation page now opens on your whole empire: what your companies are worth, your part of it, what they make a year, the cash in their accounts, their staff and products, and the share price of any on the stock market.",
        "Your companies show as a tree. Set one as part of another, and see the apps and products each one owns.",
        "Move a product from one company to another, or to yourself, with a tap.",
        "Each company shows who owns how much of it: you, the investors you sold a slice to, and the public once it is on the stock market.",
      ],
    }],
  },
  {
    // His companies on a page of their own, first in Business (characterTabs.js): "maybe call it coperation so we can add more to it" (HazePURPLEx, 2026-12-17).
    id: "2026-12-corporation-page",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Your Corporation page",
      items: [
        "Your companies now have their own page, Corporation, first under Business on your Character screen.",
        "Each company's account, what it owns and what it earns are all there, moved from the Wealth page.",
        "Wealth now keeps to your own money: what you are worth, what comes in and goes out, and where it went.",
      ],
    }],
  },
  {
    // A move to another country carries all of him (person.js withHome, countryLife.js): "Yes fix it" (HazePURPLEx, 2026-12-17).
    id: "2026-12-moving-abroad",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Moving abroad",
      items: [
        "Move to another country and your whole life goes with you: where you spend your days, the news you get and the place you call home. Your old place stays yours.",
        "You pay the tax of the country you live in. Set your own rate in Settings on your Character screen and it stays yours anywhere.",
        "Awards and talks are named for your new city, and a bigger country helps your apps find more people.",
        "If an earlier move got stuck halfway, your next time skip finishes it.",
      ],
    }],
  },
  {
    // A lighter life skip (AI/lifeSkipText.js), the grouped Character screen (characterTabs.js) and what happened after a skip (recapBusiness.js): "Do 1 2 3" (HazePURPLEx, 2026-12-17).
    id: "2026-12-lighter-and-tidier",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Lighter and tidier",
      items: [
        "After every time skip, the card at the top of your events now shows what really happened: new users, money in, what your company is worth, your share price, and how your press and deals went.",
        "It starts with what's waiting for you, like an investor's offer or an award invite. Tap one to go straight to it.",
        "Your Character screen is sorted into You, Money, Business, Women and Secrets, instead of one long list. Everything is still there.",
        "Time skips in a one-person game send your AI about a fifth less. The rules for running countries are gone, so it can pay more attention to yours.",
      ],
    }],
  },
  {
    // Investors, floats, big moments and the home that grows (runtime/investors.js, moments.js, homeRise.js): "5 6 AND 2" (HazePURPLEx, 2026-12-17).
    id: "2026-12-the-big-time",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "The big time",
      items: [
        "New Investors page. When your company is worth enough, people offer money for a slice of it, or to buy one of your apps outright. Take it, refuse, or ask for more.",
        "Float your company on the stock market once it's worth enough. Its share price moves every time skip, and you can buy and sell shares.",
        "Big moments come to you as your numbers grow: award nights, magazine covers, talks, rich lists. Accept on the Press page, then play the night out yourself or just skip time.",
        "Where you live now matters. Move up from your room to a warehouse, a tower and your own island on the Properties page. Better places get more out of your staff and let you build far bigger machines.",
        "Throw a party at your place. The better the place, the bigger the guest list and the more people hear about you.",
      ],
    }],
  },
  {
    // Press, showings, deals that bring users, ventures built on each other (runtime/press.js, ventureReach.js): "Do 1/2/3 and 4" (HazePURPLEx, 2026-12-17).
    id: "2026-12-making-a-name",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Making a name for yourself",
      items: [
        "New Press page on your Character screen. Pitch an outlet, see how likely they are to say yes, and hear back at a time skip. The bigger the name, the more users and fame it brings, and a bad interview costs you. Some will ask you first.",
        "Show off what you build. The Workshop has a Show it off button: take it out in public or reveal it on stage, and mention one of your apps. Every new Mark is fresh news.",
        "Deals bring users. If a partner shows your app to their customers, a signed deal brings people every time skip, by how big they are and how good your app is. If you're paid for each one, that's now counted from the people who really came.",
        "A signed deal paying into your company now counts toward what the company is worth.",
        "Build a new app on an old one. It starts almost as good, and some of the old one's users come over once it's out.",
      ],
    }],
  },
  {
    // A company is worth what it has proved (ventures.js companyProven): "The worth still seems super wack" (HazePURPLEx, 2026-12-17).
    id: "2026-12-worth-earned",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Company worth, fixed",
      items: [
        "One good week no longer makes a company worth a fortune. Its worth still aims at five years of its profit, but it builds up to that over its first year of trading.",
        "Each business it owns counts by how long it has been out, so launching a second one doesn't send the figure flying either.",
        "A company already showing too much is put right at your next time skip. A higher worth you set yourself stays.",
      ],
    }],
  },
  {
    // His deals and what he has settled (runtime/deals.js): "DO 1-2" (HazePURPLEx, 2026-12-17).
    id: "2026-12-deals-and-decisions",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Deals and decisions",
      items: [
        "Your Character screen has a Deals page. Each deal shows what you want beside what they want, where you still differ, the money both ways, whose move it is and what's due next.",
        "Accept, counter or walk away right there, or tell your Advisor. Nobody else can sign for you: if they say yes during a time skip, it waits for you.",
        "Your Advisor fills a deal in as you talk terms and reads it from there, so ask what they want at any time. The other side keeps to what they said, and can answer you during time skips.",
        "A signed deal pays every time skip into the right account, until its last day. One paid by use starts paying once your app is out.",
        "A new Decisions page lists what you've settled for good, like a price that never changes. Your Advisor reads it before every reply and the story sticks to it. Add, change or remove anything on it yourself.",
      ],
    }],
  },
  {
    // A venture goes public only by its launch, his decision (runtime/ventures.js withLaunch).
    id: "2026-12-your-launch",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "You decide when it launches",
      items: [
        "An app or business you're still building now goes public only when you launch it. Nothing else can do it: not a bug fix, a test build, a time skip or a line in the story.",
        "Its card in Ventures has Launch now, a launch day and Put on hold. The Advisor can do all three, and won't pick a day for you.",
        "You can mark a release as a private test, so it brings in no users. Ship a feature today and it's out today.",
        "\"Launch today\" now works. Before, it could leave an app stuck with no users for good.",
        "The Advisor remembers the features you've added to an app, instead of just the last two releases.",
        "Ask the Advisor to change what an app is, and it now updates \"What it is\" on its card.",
      ],
    }],
  },
  {
    // Rostra as a network of its own (runtime/rostraNetwork.js, rostraLife.js; GameUI/rostraPages.jsx).
    id: "2026-12-rostra-reworked",
    kind: "major",
    date: "2026-12-17",
    banners: [
      {
        theme: "contactSheet",
        title: "Rostra, rebuilt",
        subtitle: "Posts, photos, stories and followers, like a real social network",
        lead: "Rostra isn't just politicians any more. Post something, skip some time, and see how it did. What people think of it comes with each time skip, so posting never costs an AI request.",
        sections: [
          {
            heading: "Post, reply, like",
            icon: "heart",
            items: [
              "Open any post to read its replies and write your own. Like it, repost it or quote it.",
              "Add a photo by saying what's in it. Put up a story and it stays until the next time skip.",
              "Your posts now get views and likes that fit how many people follow you. Most do alright, and a few take off.",
            ],
          },
          {
            heading: "Your profile",
            icon: "star",
            items: [
              "You start with a few followers and gain more from good posts and from being well known.",
              "Your ventures and secret identities each have their own account. Nobody links an identity to you.",
              "A post about a venture can bring it new users. One that takes off raises your Public profile.",
            ],
          },
          {
            heading: "People you know",
            icon: "people",
            items: [
              "The people in your life post about their own days, and those who know you can follow you, like your posts and reply.",
              "What's between you and them stays private unless the story makes it public.",
            ],
          },
          {
            heading: "Explore and notifications",
            icon: "eye",
            items: [
              "See what's trending, search people and posts, and find people you may know.",
              "Notifications show who followed, liked, quoted or replied to you.",
              "When you play as one person, your time skips have less to write. The posts arrive a little after.",
            ],
          },
        ],
      },
    ],
  },
  {
    // What a power only for a scene is, told outside one (runtime/powersInPlay.js scenePowersMeant).
    id: "2026-12-the-grip",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "The Grip isn't a robot part",
      items: [
        "The Advisor and time skips now know what The Grip and your other bedroom powers are, so they stop mixing them up with your robotics.",
        "Name one in chat and the Advisor gets its full description.",
        "The week planner no longer offers to train them like a workout.",
      ],
    }],
  },
  {
    // What a life sim's skip may say he did (runtime/hisOwnDoing.js).
    id: "2026-12-your-own-doing",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Time skips don't act for you",
      items: [
        "A time skip no longer has you buy things, start businesses or meet women you never chose to.",
        "What you did in it is your orders, your plans and your routines. Everything else comes to you and waits for your answer.",
        "With little going on you get fewer events about yourself, instead of made-up ones, and quiet skips are quicker.",
        "If it still says you bought, started or agreed to something that wasn't your order or plan, it isn't saved, and new women stay \"Not met yet\".",
      ],
    }],
  },
  {
    // Its records asked for last and every time (AI/recordsLast.js).
    id: "2026-12-advisor-records",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "The Advisor uses your systems",
      items: [
        "When you start, buy, meet or plan something, the Advisor is now reminded at the end of every message to save it, with the exact way to do it.",
        "This is for quick models with thinking turned off, which often told the story and saved nothing.",
        "If a reply still leaves out what it should have saved, the game checks it in the background and fills it in.",
      ],
    }],
  },
  {
    // One request fewer in a life sim, and Command Code's Ultrafast model (AI/transportDiagnostics.js).
    id: "2026-12-quicker-skips",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Quicker time skips",
      items: [
        "In a game where you are one person, a time skip no longer waits for a second request about world politics. It could add up to a minute.",
        "Thinking can be turned off on Command Code's DeepSeek V4.1 Flash Ultrafast as well.",
        "For the quickest skips, add that model to your list and choose it for Time skip under Per-task models.",
      ],
    }],
  },
  {
    // From a review of the week's changes (runtime/review20261217.test.js).
    id: "2026-12-week-review",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Bug fixes",
      items: [
        "A girlfriend who spends one night with you in disguise still knows who you are afterwards.",
        "Presents to family no longer put them among your women, and family are off every list of women to pick.",
        "Price tiers called Tier 1, Tier 2 and so on keep their names and prices.",
        "Cult members you ignore drift away at the same rate whether you skip days or months.",
        "How worked up a woman is no longer drops to nothing when she texts first.",
        "If you leave her on read, she waits a few days before asking again.",
      ],
    }],
  },
  {
    // Winding her up by text between nights (runtime/dirtyTexts.js, GameUI/phoneMessages.jsx).
    id: "2026-12-dirty-texts",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Dirty texting",
      items: [
        "Wind her up by text: a new button in your conversations with women you've had or are seeing, with lines to send or change.",
        "A bar shows how worked up she is. It fades over a few days, and your next night with her starts from there.",
        "They can start it too, and text you for no better reason than wanting you.",
        "Start a scene with her straight from the conversation.",
      ],
    }],
  },
  {
    // Bets on how much of him she takes (runtime/sizeBets.js, GameUI/scene.jsx, GameUI/dickTab.jsx).
    id: "2026-12-size-bets",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Size bets",
      items: [
        "In a scene, bet her she can't take more of you than last time, with a prize for you and one for her.",
        "She can take the bet or laugh it off. If she takes it, press Let her try and see who wins.",
        "If she gets there, that is how much of you she takes from then on.",
        "Prizes can be collected that night or the next time, and Dick's page keeps the score.",
      ],
    }],
  },
  {
    // From a play-through of a new Fate 4.0 game.
    id: "2026-12-night-undo",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Small fixes",
      items: [
        "Undo on a night with someone now takes back everything about it, including what she said of him and any personal best.",
        "The women you are seeing, and the Mirrors who know you, are listed when you start a scene.",
        "Presents to someone you have only just met are remembered.",
        "Changes now says when you become one of your identities, and when you are yourself again.",
      ],
    }],
  },
  {
    // Moves in a scene with one of the Mirrors (runtime/mirrorMoves.js).
    id: "2026-12-mirrors-in-bed",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "The life before",
      items: [
        "In a scene with one of the three Mirrors there is a new row of moves that only work with her.",
        "Let one who suspects find out who you are, or be the man she knew: her Warlord, her Architect or her Paragon.",
        "With two of them, let them compare notes. Win back all three, and you can be all three men at once.",
      ],
    }],
  },
  {
    // The women who have had him as one of his identities (runtime/identityWomen.js, GameUI/identityCards.jsx).
    id: "2026-12-known-as",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "She knows you as someone else",
      items: [
        "Spend a night with a woman while you are one of your secret identities, and to her you are that man.",
        "She uses his name, in bed and in her texts, and has no idea there is another one.",
        "Each identity's card lists the women who have had him, with a button to tell her who you really are.",
      ],
    }],
  },
  {
    // Ways for a scene to begin, and the things he gave her at hand in it (runtime/sceneOpeners.js, GameUI/scene.jsx).
    id: "2026-12-how-it-begins",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Choose how it begins",
      items: [
        "When you start a scene you can pick how it begins: against the door, in the shower, over the desk, half asleep in the morning and more.",
        "Leave it unpicked and the story decides, as before.",
        "Anything you have given her, such as lingerie or jewellery, is a button in the scene, ready to bring out.",
      ],
    }],
  },
  {
    // His bests in one night and the places (runtime/sexRecords.js), on his voice's page.
    id: "2026-12-personal-bests",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Personal bests, and where it happened",
      items: [
        "Each scene is now counted against your personal bests: her orgasms, your finishes, positions, women at once and times held back.",
        "Beat one and the night's write-up says so.",
        "Dick's page keeps them all, with who and when, beside every place it has happened and who was there first.",
      ],
    }],
  },
  {
    // Fantasies she lets slip (threeFormsRecords.js `fantasy`), on the scene screen and his voice's page.
    id: "2026-12-fantasies",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "What she has been wanting",
      items: [
        "After a night, a woman may let slip something she has been wanting to do with you.",
        "It goes on a wish list on Dick's page, and shows as a button the next time you are in a scene with her.",
        "Give it to her and it is ticked off.",
      ],
    }],
  },
  {
    // The day after a night with him, the spoilt, and the word of him (runtime/afterHim.js, GameUI/dickTab.jsx).
    id: "2026-12-after-him",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "She can still feel you",
      items: [
        "For up to three days after a night, she still feels the size of you. It shows in her texts and in how she is with you.",
        "After a few nights, a woman who is used to you is spoilt for anyone else, and she knows it.",
        "Word of you gets round. The more women you have had, the further it goes, and now and then someone you meet has already heard.",
        "Dick's page keeps track of all three.",
      ],
    }],
  },
  {
    // The one position where he fits her best (runtime/herSpot.js), on the scene screen.
    id: "2026-12-her-spot",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Find her spot",
      items: [
        "Every woman has one position where your size and angle land exactly right. Neither of you knows which until you try it.",
        "The scene screen shows how many positions you two have tried, and stars hers once you find it.",
        "The night you find it is a moment of its own, and from then on she gets there fastest that way.",
      ],
    }],
  },
  {
    // What his size does to her in a scene (runtime/sizeImpact.js), where the Bedroom says what his body is.
    id: "2026-12-your-size",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Your size, and what it does to her",
      items: [
        "Scenes now dwell on what your size does to her: one thing a beat, fitting the position, and never the same thing twice in a night.",
        "The scene screen shows how much of you she takes. It grows with every night, and the first time she takes all of you is a moment of its own.",
        "A new Use your size row lets you take it inch by inch, hold it there, or make her say what it is doing to her.",
        "Every woman who has taken all of you joins the full length club on Dick's page.",
        "Put your length in inches on the Bedroom tab to see it counted.",
      ],
    }],
  },
  {
    // The book his own talking voice keeps (runtime/dicksBook.js, GameUI/dickTab.jsx).
    id: "2026-12-dicks-book",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Dick's little black book",
      items: [
        "Dick has a page of his own on your Character screen: how he is doing today, his titles, and everything he has to boast about.",
        "Have him put a call through to any woman's and strike a secret pact. She knows nothing of it, and it decides nothing for her.",
        "A signed pact comes up between the two of them in your next scene with her, and gets ticked off when it is paid.",
        "After each night hers leaves a review of him, beside what she said when she first saw him.",
        "It is there in any game whose Bedroom has a voice that speaks in every reply.",
      ],
    }],
  },
  {
    // One of the Mirrors' own page (GameUI/sophieTab.jsx): what she cannot do without, the secret, the code, her picks and her husband's money (runtime/mirrors.js).
    id: "2026-12-sophies-page",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "A page just for Sophie",
      items: [
        "In Fate: London 4.0, Sophie has a page of her own on your Character screen.",
        "A honey jar shows how long it has been since you last gave her what she is addicted to. Leave it a week and she texts you, in words only you understand.",
        "It holds your secret, the holy phrases you two use in front of people, and the women she has picked out for you both.",
        "It also keeps count of what she has quietly taken from her husband, and lets you ask her to leave him.",
      ],
    }],
  },
  {
    // The Mirrors (runtime/mirrors.js, GameUI/mirrorsTab.jsx), where a scenario has them.
    id: "2026-12-three-mirrors",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "The women from his past lives have lives of their own",
      items: [
        "A scenario can now give you women from past lives, one for each side of you. In Fate: London 4.0 they are Seraphina, Valeria and Sophie.",
        "A new page on your Character screen, The Mirrors, shows who each is now, whether she knows it is you, and what wins her back.",
        "They get on with their own work in every time skip, and word of it reaches the page.",
        "Win all three back and you are the Emperor, with your three ledgers summed up as one.",
      ],
    }],
  },
  {
    // Positions by how many women are there, piercings, tattoos, photos and training in a scene (runtime/sceneLedger.js, GameUI/scene.jsx).
    id: "2026-12-scenes-for-more",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "More in a scene, and more of you",
      items: [
        "With two or more women in a scene there is an All together row, with positions for as many as are there, the women with each other among them.",
        "The scene screen can ask her for a photo or a video, or train her, and what she says yes to goes on your ledgers with the night.",
        "Piercings come up only in positions where you would feel them, and tattoos as clothes come off. One she has just had done gets its moment.",
        "None of it is repeated in the same night, and some nights it does not come up at all.",
        "Your own practices can now say how many women they take.",
      ],
    }],
  },
  {
    // What his three forms keep of his women, and his cults' devotion (runtime/threeForms.js, devotion.js; GameUI/threeForms.jsx).
    id: "2026-12-three-sides",
    kind: "major",
    date: "2026-12-17",
    banners: [
      {
        theme: "threeSides",
        title: "Three Sides of Him",
        subtitle: "The Warlord, the Architect and the Paragon each keep their own women",
        lead: "All three ledgers on your Character screen now open with the women in your life, kept the way that side of you would keep them. You ask, in your own words. She answers for herself.",
        sections: [
          {
            heading: "The Warlord's Ledger",
            icon: "swords",
            items: [
              "Conquests: every woman you have had, how often, and when.",
              "Orders: tell her what to do and see whether she does it. Videos and tattoos work the same way.",
              "Three photos for each: nude, during sex, and The Claim. JAX keeps them, so none can ever leak.",
            ],
          },
          {
            heading: "The Shadow Ledger",
            icon: "eye",
            items: [
              "Arrangements: what you offer her and what it asks of her.",
              "The Roster: who you are trying for a child with, who is pregnant, and whose child is where.",
              "Training in Deep, Control and Stamina, each going from learning to good to his.",
            ],
          },
          {
            heading: "The Paragon's Ledger",
            icon: "heart",
            items: [
              "What he says beside what he does: tell her she is the only one, and the page lists who you have been with since.",
              "Piercings are his to ask for.",
            ],
          },
          {
            heading: "Cults that care how you treat them",
            icon: "people",
            items: [
              "Each member now has devotion. Nights, gifts and a word from you raise it, weeks of nothing lower it.",
              "One who loses all of it walks out, and one treated badly may turn on you.",
              "Say whose a cult is, and that side's ledger shows it.",
            ],
          },
        ],
      },
    ],
  },
  {
    // Old routine put into totals (runtime/tidyLife.js), undo entries that keep only what changed (recordChanges.js), and a lighter check for missed records (AI/recordCheckView.js).
    id: "2026-12-tidy-life",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "A long life stays quick",
      items: [
        "In a life game, routine entries older than about three months are now put into monthly totals: arranged nights, your diary and small payments.",
        "Every count and sum stays the same. Scenes you played, big moments and your texts are kept whole.",
        "Saves are about a third smaller, so games load and save faster.",
        "\"Check for anything missed\" now sends far less to the AI, so it costs less.",
      ],
    }],
  },
  {
    // What a new thing needs to work, told to the Advisor whole (runtime/settingUp.js), and a launch day where none was given (ventures.js fileVentureReply).
    id: "2026-12-set-up-in-one",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "The Advisor sets things up in one go",
      items: [
        "Start an app, a café, a company, a job, a cult or a false name in one message: the Advisor is now told every detail each one needs to work.",
        "What you leave out gets a sensible figure, and one short line tells you which.",
        "An app or business set up without a launch day gets one, shown under the reply. It used to sit there, never launching.",
        "Anything left half set up, such as a woman you are dating with no birth date, is finished in the Advisor's next reply.",
      ],
    }],
  },
  {
    // Price tiers and what a release does (runtime/ventureTiers.js, ventures.js settleVentures, GameUI/ventures.jsx).
    id: "2026-12-price-tiers",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Price tiers, and releases that matter",
      items: [
        "Apps and online businesses now have price tiers. New apps start with Free and Premium at 5 a month, and you can rename, reprice or add up to six.",
        "Each venture's page shows how many people are on each tier, how many moved up or down, and what each tier brings in.",
        "A release is now a fix, an update or a big version. Good ones bring people at once, move some up a tier and get good press for a few weeks.",
        "Poor quality can make a big version flop, which loses people and gets bad press.",
        "Places and client firms have their own sizes, such as a special, a new menu or a refit.",
        "Your old subscriptions are kept as they were, as a tier.",
      ],
    }],
  },
  {
    // A skip's story written by its ventures' own figures (runtime/ventures.js skipVenturesReminder, settleVentures).
    id: "2026-12-story-reads-the-app",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "The story reads your business page",
      items: [
        "Time skips are now given the exact users, price, staff and money each of your ventures ends on.",
        "Their stories are told to use those figures as they are, and to make up no new versions.",
        "If something in the story really does move a number, such as a scandal, your page follows it.",
        "Clear numbers the game used to miss, like \"23,400 active users\", now count.",
      ],
    }],
  },
  {
    // The Advisor's prompt in a life sim (AI/lifeAdvisor.js, ruleSections.js `apart`, bedroom.js).
    id: "2026-12-lighter-advisor",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "A lighter Advisor",
      items: [
        "In a life game, each Advisor message now sends less, so it uses fewer tokens.",
        "The leftover talk of leading a country, armies and diplomacy is gone from it.",
        "Details only the scene screen needs stay there. Scenes themselves are unchanged.",
        "What stays the same goes first, which some AI services charge much less for.",
      ],
    }],
  },
  {
    // Action cards only when asked for in one person's life sim (AI/main.jsx LIFE_ACTIONS_DIRECTIVE, advisor.jsx).
    id: "2026-12-cards-when-asked",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Action cards only when you ask",
      items: [
        "In a life game, your Advisor no longer adds Proposed Action cards of its own accord.",
        "Want one? Use the Action button, or ask for it in your message.",
        "Replies finish sooner, as the extra check for missing cards after each one is gone there.",
      ],
    }],
  },
  {
    // Powers keep the last use and who saw (runtime/character.js normalizePower); a person's own entry in the scenario's
    // rules goes to scenes and texts (rulesAbout.js ownRules).
    id: "2026-12-who-she-is",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Scenes know who she is",
      items: [
        "Scenes and texts now read what your scenario wrote about her: her looks, her work and her past with you.",
        "A scene no longer brings in what you were doing with somebody else just before it.",
        "Powers that are always on no longer list every use or fill your record messages.",
        "Powers you call on show only the last time you used them.",
        "Anyone who sees a power is remembered for good, and it no longer counts as using it twice.",
      ],
    }],
  },
  {
    // The Model reasoning toggle's off, sent to Command Code too (AI/transportDiagnostics.js reasoningOffFor).
    id: "2026-12-thinking-really-off",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Model reasoning: off means off",
      items: [
        "With Model reasoning off, DeepSeek on Command Code now answers without thinking first, so replies should come sooner.",
        "It also works there for MiMo V2.6 Flash and Hy4 Flash. Models that must think are left as they were.",
        "A model with its own reasoning setting in its custom parameters keeps it.",
      ],
    }],
  },
  {
    // A scene's answer with a field too many is kept without it, not asked for again (gameplay.js playSceneBeat).
    id: "2026-12-scenes-written-once",
    kind: "minor",
    date: "2026-12-17",
    banners: [{
      title: "Scenes written once",
      items: [
        "A small slip in the AI's answer no longer makes a scene start over and be written twice.",
        "The same goes for the write-up when a scene ends.",
        "How scenes read and play has not changed.",
      ],
    }],
  },
  {
    // His powers acted on by the game and read last by the Advisor (runtime/powersInPlay.js), his workshop
    // (workshopRecords.js) and going back to earlier today (rewind.js).
    id: "2026-12-powers-that-work",
    kind: "minor",
    date: "2026-12-16",
    banners: [{
      title: "Powers that really work",
      items: [
        "Each power has a Use button in Character, Powers. Say what you do with it, and it happens.",
        "The game does its part itself: it moves you, heals you or changes your face.",
        "Your Advisor and time skips now bring your powers in by themselves, and offer them as choices.",
        "A power that builds opens a Workshop: describe a robot, build it, improve it, then sell it.",
        "A power that goes back in time returns you to earlier today. Only you remember the rest.",
      ],
    }],
  },
  {
    // Each scene her own, remembered and followed up, powers with settings, and his looks (runtime/sceneHer.js,
    // sceneNights.js, sceneEase.js, readyPowers.js).
    id: "2026-12-nights-of-their-own",
    kind: "minor",
    date: "2026-12-16",
    banners: [{
      title: "No two nights the same",
      items: [
        "Scenes now know how she feels about you, what you've been through and your past nights.",
        "Each night has its own feel, and lines already used don't come back.",
        "Her experience and how used to you she is change how it goes. Both are in Household, Bedroom.",
        "When it ends, her feelings can change, her likes fill in, and she might text the next day.",
        "Character, Powers: give a power settings like Off, Low and Full, and switch it during a scene.",
        "Character, Body & Health: say how good-looking you are, and people react to it everywhere.",
      ],
    }],
  },
  {
    // Each person's band, picked in the Bedroom (bedroom.jsx WhoIsInWhich).
    id: "2026-12-pick-bands",
    kind: "minor",
    date: "2026-12-16",
    banners: [{
      title: "Pick everyone's band",
      items: [
        "Household, Bedroom now lists everyone, with their band to pick beside them.",
        "What your rules say about a band shows under it, so you can see what it changes.",
        "Your Advisor never changes one you picked. Clear it and your Advisor decides again.",
      ],
    }],
  },
  {
    // The scene screen, reviewed (runtime/sceneGate.js, scene.js sceneHappened, GameUI/sceneOpen.js).
    id: "2026-12-scenes-reviewed",
    kind: "minor",
    date: "2026-12-16",
    banners: [{
      title: "Better scenes",
      items: [
        "Start the night and Start a scene work straight away, without opening your Advisor first. There's a Start a scene button on their page too.",
        "A night only goes on your records if something happened.",
        "Your messages are never held back because of a word in them. A scene starts when you ask for one, or when the story gets there.",
        "Stop a reply while it's being written, try again, have it written again, or take the last one back.",
        "Scenes are only with adults whose age the game knows. If an age is missing, it asks you.",
        "Each move sends your AI about half as much to read.",
      ],
    }],
  },
  {
    // His phone holds every conversation (runtime/phoneChats.js); no Diplomacy panel where he is one person.
    id: "2026-12-all-on-your-phone",
    kind: "minor",
    date: "2026-12-16",
    banners: [{
      title: "Everyone's on your phone",
      items: [
        "When you play as one person, the Diplomacy screen and its bell are gone. Every conversation is on your phone.",
        "Your old chats have moved to Messages, and chats with several people are now group chats.",
        "The Text button on someone's page works for everyone, your secret agents included.",
        "When your Advisor writes a message for you, its button opens your phone with the text ready to send.",
        "Whoever keeps your records can still update them when you text.",
      ],
    }],
  },
  {
    // What he wears, has on him and has at home, and his outfits (wornPanel.jsx, runtime/belongings.js).
    id: "2026-12-what-you-wear",
    kind: "minor",
    date: "2026-12-16",
    banners: [{
      title: "Get dressed properly",
      items: [
        "Possessions now opens with You: press Shoes, Top, Coat and the rest to change what you have on. New shoes take the old pair off.",
        "Save what you're wearing as an outfit, put it on in one press, and pick one for a plan in your Week Planner or Calendar.",
        "Things can be on you or at home. Leave your passport behind and you won't have it at the airport.",
        "People notice your clothes, accessories and scent. They're no longer told what's in your pockets.",
        "Your things remember who gave them to you, when you got them and when you last wore them.",
      ],
    }],
  },
  {
    // Calls, group chats, photos and the dating app (phoneCall.jsx, phoneGroup.jsx, phoneDating.jsx).
    id: "2026-12-calls-and-groups",
    kind: "minor",
    date: "2026-12-16",
    banners: [{
      title: "Calls, group chats, photos and dating",
      items: [
        "Call anyone from their texts or their contact card. They may not pick up, and what you both say stays in your conversation.",
        "Start a group chat with two to six people. Whoever would answer does, and plans made there go in your Week Planner.",
        "Send a photo by describing what's in it. They can send you photos too, told in words.",
        "The new Dating app shows you people you don't know. Like one who likes you back and they join your contacts, with their first message waiting.",
        "Calls, group chats and finding new people to date each use a request to your AI.",
      ],
    }],
  },
  {
    // The phone's apps that do something (phoneCalendar.jsx, phonePeople.jsx, phoneMoney.jsx, phoneHome.jsx).
    id: "2026-12-phone-apps",
    kind: "minor",
    date: "2026-12-16",
    banners: [{
      title: "A phone you can actually use",
      items: [
        "Your home screen shows your next plan, your balance and who's texted you.",
        "Calendar: add, move and cancel plans, and see birthdays coming up.",
        "Bank: send people money, and see your companies' accounts.",
        "Contacts, Maps and News do more: open someone's card, find your homes and businesses, and read stories about you or send one to someone.",
        "New apps: Business shows how each one is doing and what needs you. Gifts sends someone a present, and they text you about it. Memories keeps a timeline of you and each person.",
      ],
    }],
  },
  {
    // What a text changes (phoneReplies.js), plan times (schedule.js timeOf), longer threads (phoneTexts.js).
    id: "2026-12-texts-that-matter",
    kind: "minor",
    date: "2026-12-16",
    banners: [{
      title: "Texts that matter",
      items: [
        "When you and someone agree on a plan by text, it goes into your calendar and Week Planner with the day, time and place. You can take it off right there in the chat.",
        "Moving or cancelling it by text changes the plan too.",
        "What you text can change how someone sees you, a step at a time, with the reason on their page.",
        "People text more like people: shorter, sometimes two or three in a row, and each in their own way.",
        "Your chats are kept in full now, and people remember what you said long ago.",
        "Plans can have a time, like 9pm, and the game asks before you skip past one that's tonight.",
      ],
    }],
  },
  {
    // One stage a person (circle.js STAGES, people.js settleStage) and the Inner Circle as a list with pages
    // (circle.jsx, circleForm.jsx).
    id: "2026-12-one-page-each",
    kind: "minor",
    date: "2026-12-16",
    banners: [{
      title: "One page for everyone in your life",
      items: [
        "The Inner Circle is now a short list. Click a name to open their page, with who they are, how things stand and what's happened between you.",
        "Everyone has one stage: met, talking, dating, girlfriend, wife, ex, friend or family. Change it once and the Household, your phone and the AI all follow.",
        "People you text back and forth move to Talking by themselves. Breaking up makes someone an ex and keeps your history. Only you decide when someone is your girlfriend or wife.",
        "Someone can work for you and be something to you at the same time, like a secret agent who's also your girlfriend.",
        "The Edit form is shorter. It keeps everything you've written, and only asks about orders, deals or secrets when they apply.",
        "Text someone or plan a date with them straight from their page.",
      ],
    }],
  },
  {
    // Places and client work (ventures.js VENTURE_KINDS type, usualOf, reachOf, priceOver).
    id: "2026-12-real-businesses",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Cafés, Clubs and Firms",
        items: [
          "Businesses no longer all work like apps. Start a café, restaurant, bar, nightclub, gym, barber, hotel or high-street shop, and its usual prices, staff and rent are filled in for you.",
          "Places hold only so many regulars. When one is full, open another: press Open another on its card, or let its manager do it when there is money to spare.",
          "Consultancies, agencies, software studios, law firms, security, construction and cleaning companies are paid a fee by each client, and take on only as many as their people can handle. Hire to grow.",
          "The better a place or firm is, the more it can charge, up to twice the usual. Its card tells you how much.",
          "Apps, channels, games and your other businesses work as before. To switch one over, change its Kind under Edit.",
        ],
      },
    ],
  },
  {
    // A company's worth by its ventures' profit (ventures.js companyWorth, character.js withCompanyWorths).
    id: "2026-12-company-worth",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "What Your Company Is Worth",
        items: [
          "Your company is now worth what it earns: about five years of the profit its ventures make, worked out every time skip. It used to stay at whatever it was set up with.",
          "It goes up as they grow, and counts toward what you are worth in all.",
          "Set a higher figure yourself and yours stays until the company outgrows it.",
        ],
      },
    ],
  },
  {
    // The life sim's Advisor (main.jsx lifeView), its skips' event counts (jumpSegments.js), meetings (schedule.js
    // nextMeeting) and where he met people (circle.js notMetYet).
    id: "2026-12-life-sim-tune-up",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Life-Sim Tune-Up",
        items: [
          "Messages to the Advisor are much lighter in a life sim: over a quarter less is sent each time. Your scenario's rules were being sent twice, along with instructions for running a government you don't have.",
          "The Advisor now sees more of your own history at once, with older events shortened.",
          "Longer life-sim skips ask for fewer events, so they finish sooner: 8 to 12 for a month, and 5 to 8 for two weeks.",
          "Skipping past a day you have plans with someone now asks first: stop on that day and play it yourself, or let the skip play it.",
          "The Advisor is told who you have not met on record, and writes down where you met people, so nobody you know is taken for a stranger.",
        ],
      },
    ],
  },
  {
    // Nobody he has not met texts him as someone he knows (phoneTexts.js strangerToHim, pastWithHimLine).
    id: "2026-12-texts-from-strangers",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "No More False Memories",
        items: [
          "People you have never met no longer text you as if you were old friends. While you play, they do not text at all.",
          "In a time skip, a stranger can only write if something happened to give them a reason, and they have to say who they are and how they got your number.",
          "Nobody invents dinners, dates or promises that are not in your records any more, and if you say you don't know them, they don't argue.",
          "Where you met, on someone's card in the Inner Circle, is how the game knows you have met.",
        ],
      },
    ],
  },
  {
    // Who someone is with (circle.js partner).
    id: "2026-12-circle-relationship",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Who They Are With",
        items: [
          "People in the Inner Circle now have a Relationship box under Edit: who they are with, by name, and how it stands, such as Hugo Carrington, on-off boyfriend.",
          "The Advisor, time skips, their texts and their own chats all read it.",
          "It can change with the story: a break-up or someone new updates the card. Between you is still for you and them.",
        ],
      },
    ],
  },
  {
    // The profile's looks on the Inner Circle's cards (household.js withLooks).
    id: "2026-12-circle-appearance",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "What They Look Like",
        items: [
          "People in the Inner Circle now have an Appearance box under Edit, and what it says shows on their card.",
          "It is kept on their profile, where the Advisor and their own chats read it, so they are described the same way each time.",
          "What you write is yours: the Advisor never changes it. Empty the box to leave it to the Advisor again.",
        ],
      },
    ],
  },
  {
    // The profile's attraction on the Inner Circle's cards (household.js withAttraction).
    id: "2026-12-circle-attractiveness",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Out of Ten",
        items: [
          "A person's card in the Inner Circle can now show how attractive they are, as a badge by their name: Average, Cute, Hot, Gorgeous, Breathtaking, or One of a kind for a 10.",
          "Set the number under Edit. It is the same number the Advisor keeps for her, so any it already gave show up by themselves.",
          "One you set is yours: the Advisor never changes it. It shows only for people whose card has their age, 18 or over.",
          "Expand, at the top of the Inner Circle, opens it across the whole screen with wider cards.",
        ],
      },
    ],
  },
  {
    // A title of his own with something it helps with (ventures.js HELPS_WITH, directorJob).
    id: "2026-12-custom-positions",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Positions of Your Own",
        items: [
          "Give a company any position you like: choose Other title when you add a director, name it, and pick what it helps with: growth, marketing, costs, releases or orders.",
          "It has half the effect of the matching top role (CEO, CMO, CFO, CTO or COO) and adds to it, scaled by how good they are. The best one for each job counts.",
          "They need a salary and a company with its own account, as your directors do.",
          "You can also pick what directors you already have with other titles help with.",
        ],
      },
    ],
  },
  {
    // What a venture is, in his words (ventures.js about).
    id: "2026-12-venture-what-it-is",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Say What Your Business Is",
        items: [
          "Every venture has a new box, What it is, at the top of its Edit form. Say what it does, who it is for and what it will never do.",
          "The Advisor and every time skip read it, so the story stops guessing what your app or business is.",
          "The story can fill it in for a venture that has none, but never changes what is there. Only you can.",
          "Notes stay as they were, for the story's running updates.",
        ],
      },
    ],
  },
  {
    // Plans for the day a skip lands on wait for him (schedule.js waitingPlansBlock; phoneTexts.js).
    id: "2026-12-plans-wait-for-you",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Your Plans Wait for You",
        items: [
          "A time skip no longer plays a meeting you planned for the day it stops on. It is told the plan is still to come, so the meeting is there for you to play yourself.",
          "The same goes for anything you agree by text for that day or later.",
          "To play a plan yourself, use Skip to your next plan on the Timeline. A skip that goes past its day still plays it for you.",
        ],
      },
    ],
  },
  {
    // The Week Planner's routines (weekPlanner.jsx; schedule.js withWeekCleared, routinesOfWeek).
    id: "2026-12-planner-clear-routines",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Clear Your Week",
        items: [
          "Routines in the Week Planner now have a ✕, so you can stop one without leaving the planner.",
          "Clear week now shows when the week only has routines in it, and lets you clear just your plans or the routines too.",
          "Stopping a routine stops it for every week. Your history of changes can undo it.",
        ],
      },
    ],
  },
  {
    // Someone filed dead on his cards (phoneTexts.js diedOnHisCards) never texts him or answers.
    id: "2026-12-no-texts-from-the-dead",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "No Texts From the Dead",
        items: [
          "Someone your records list as dead no longer texts you, during play or in a time skip.",
          "If you text them yourself, your message stays unread.",
          "They also stop appearing among the people who might get in touch.",
        ],
      },
    ],
  },
  {
    // A secret girlfriend (household.js normalizeGirlfriend, SECRET_GIRLFRIEND_RULE).
    id: "2026-12-secret-girlfriends",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Secret Girlfriends",
        items: [
          "A girlfriend can now be secret: tick Secret on her record, say who it is kept from (everyone, or particular people) and how you keep it quiet.",
          "The story keeps it off the news and out of the press, and the people it is kept from do not know, until the story has someone find out.",
          "Close calls raise her suspicion. When someone finds out, her card shows who and when, and you can make it open whenever you choose.",
          "The Advisor can set all of it too.",
        ],
      },
    ],
  },
  {
    // Tax (character.js settleTaxes, taxRates).
    id: "2026-12-tax",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Tax",
        items: [
          "Your companies now pay 20% of their profits in tax every time skip, from their own accounts. A company that makes a loss pays nothing, and the loss comes off its later profits.",
          "You pay 30% of what you earn: your salary, job wages, rent, the profit of businesses you own yourself, and what you pay yourself from a company.",
          "Cash is never taxed, and nor is money you put into your own company.",
          "Tax shows in your money record and the company's books. Change either rate, or set it to 0 for none, in the Character screen's settings.",
          "The Bank app and the Character screen count your income tax in what goes out each year, and a company's card shows its tax a month and any it could not pay.",
        ],
      },
    ],
  },
  {
    // Churn, a ceiling for every kind, and bills a business cannot pay (ventures.js churnOf, reachOf, owed).
    id: "2026-12-business-realism",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Businesses Get Real",
        items: [
          "Customers now leave: every month a business loses a share of its users or customers. Higher quality keeps more of them, and a higher price loses more. The card shows how many leave a month.",
          "Every business now has a ceiling, about the size of its country for an app, so growth slows as it gets close instead of going on for ever.",
          "A business whose account cannot pay its bills now owes them. Until they are paid, half its staff walk out and its quality and momentum fall. Put money in to save it.",
          "A business that is full with a waiting list stays full: whenever someone leaves, someone else takes their place.",
        ],
      },
    ],
  },
  {
    // A business's staffing need (ventures.js staffNeeded, staffCover).
    id: "2026-12-business-staffing",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Staff Matter",
        items: [
          "Businesses now need staff as they grow: an app one for every 5,000 users, a game one per 10,000, an online shop one per 2,000 customers, a channel one per 100,000. Cafés and other order businesses work as before.",
          "A short-staffed business grows more slowly and its quality slips each month until you hire. The card shows how many it needs.",
          "Staff beyond what it needs still make a business you run yourself grow faster. A COO makes each member of staff cover more.",
          "Businesses run for you are staffed to what they need, as far as their money allows, so expect wages on your bigger businesses from the next skip.",
        ],
      },
    ],
  },
  {
    // A property a business of his is based in (character.js usedBy, use, premisesPayerOf).
    id: "2026-12-business-premises",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Business Premises",
        items: [
          "A property can now be home to one of your businesses: pick the business on the property and what it is used as, such as its head office, café, shop or warehouse.",
          "The business's company then pays the property's upkeep from its own account. If you own the building and let it to the business, the business pays you the rent.",
          "The property shows which business is based there, and the business shows where it is based.",
          "The story knows where each business is, so its events happen there. The Advisor can set it too.",
        ],
      },
    ],
  },
  {
    // Marketing levels (ventures.js MARKETING_LEVELS): a dropdown in place of a weekly spend.
    id: "2026-12-marketing-levels",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Marketing Levels",
        items: [
          "A business's marketing is now a level you choose: None, Light, Standard, Heavy or National campaign.",
          "Each level grows it faster and costs a bigger share of what it takes a week. Heavy and National campaign also raise the most it can grow in a month, so even a business growing as fast as it can will go faster.",
          "The dropdown shows what each level would cost that business. Businesses already spending on marketing carry on at Standard, as before.",
          "The person running a business for you picks a level the takings can pay for, unless you choose one. An offer's name on its own no longer counts as marketing.",
        ],
      },
    ],
  },
  {
    // A company's directors in five roles help what it owns (ventures.js DIRECTOR_ROLES, companyBoost).
    id: "2026-12-company-directors",
    kind: "minor",
    date: "2026-12-16",
    channel: "beta",
    banners: [
      {
        title: "Hire a Management Team",
        items: [
          "A company's directors can now be its CEO, CMO, CFO, CTO or COO, and each helps every business the company owns: faster growth, more from marketing, lower running costs, a bigger boost from each release, or more orders served.",
          "Each hire is rated from 1 to 5 for how good they are, and a better hire helps more. The Advisor rates them by who they are, and you can change it.",
          "Only a paid director counts, and you as owner add no bonus. The company card shows what each one adds.",
          "Ask the Advisor to hire one, or add them on the company's card in the Wealth tab.",
          "A director's salary can now be changed on the company's card: tap it, type the new amount and save.",
          "Someone the story hires to run part of your company is now filed as its director straight away, at the pay agreed, so they start helping at once.",
          "A paid CEO or other role director now handles their part of the company themselves: staff take problems to them, and they only come to you for what an owner must decide, or what your agreed terms say.",
        ],
      },
    ],
  },
  {
    // A time skip whose answer has events and no stop date (gameplaySchemas.js, timelineDates.js).
    id: "2026-12-skips-stop-date",
    kind: "minor",
    date: "2026-12-15",
    channel: "beta",
    banners: [
      {
        title: "Time Skips That Finish",
        items: [
          "Some AI models, DeepSeek among them, sometimes leave out the date a time skip ends on. The skip used to be thrown away and asked for again, and could hang.",
          "Now the game fills that date in itself and keeps the skip's events.",
          "Some AI services stop a time skip with an error saying they could not read the model's answer. The game now asks for the same answer again in a plainer form, so the skip goes through.",
          "While a time skip is being written, events the model left blank no longer show up as empty cards.",
          "A busy Week Planner no longer slows time skips down: the same plan made many times is shown to the AI once, and only plans with other people in them have to be answered. The rest are marked done as planned.",
        ],
      },
    ],
  },
  {
    // Fate's Nation Mode taken out (server/seed/bundled/fate): he leads a country only as a person.
    id: "2026-12-fate-lead-as-yourself",
    kind: "minor",
    date: "2026-12-15",
    channel: "beta",
    banners: [
      {
        title: "Fate: lead a country as yourself",
        items: [
          "Fate no longer has a Nation Mode. You never take over a country as your own.",
          "You can still come to lead one as yourself: win an election, take an office or seize power, and you are at its head while the country carries on around you.",
          "Your own records, from your money to your people, carry on exactly as before.",
        ],
      },
    ],
  },
  {
    // Life-sim time skips (Game/AI/lifeFocus.js, runtime/lifeEvents.js; personalScreens lifeFocus): his life, his
    // country's news and the world's roundups, his life private.
    id: "2026-12-life-focus",
    kind: "minor",
    date: "2026-12-15",
    channel: "beta",
    banners: [
      {
        title: "Life-sim time skips",
        items: [
          "A new option for games where you play one person: \"Life-sim time skips\", under Personal screens in the game's features. It starts switched off.",
          "With it on, about half of a skip's events are your own life, about a quarter are the news of the country you live in, and one to three, by the skip's length, are roundups of the rest of the world. Each event says which it is.",
          "Your life is private. Only you, your Advisor and the people who were there know about it: it never reaches the News, Rostra, other countries' leaders or anyone who texts you without having been there.",
          "What you do in front of the world is the exception: a speech, an election, an office you take, a launch or a scandal is public, and everyone hears of it.",
          "Countries keep no stats in these games: skips no longer work out every nation's figures, and nothing is refreshed for them in the background, so skips are smaller.",
          "Only the countries your life touches are simulated in full. A holiday abroad brings that country in for its days, and moving home moves it with you. While none of them is at war, the fighting of wars abroad is left out, so skips are smaller and quicker.",
          "Taking charge of a country switches it off, and the whole world is simulated again.",
          "The world's ongoing stories, like a war or a crisis abroad, now move along inside the world roundups instead of each getting an event of its own, so your life keeps its share of a skip.",
          "Skips no longer read private briefings on far-off countries' leaders or guidance on country stats: only the countries in your life are briefed, which makes each skip smaller.",
          "Fixed: the AI was still being asked to \"simulate everything that happens in the world\" at the end of every life-sim skip, which filled skips with world news. It is now asked for your life, your country's news and the world's roundups.",
          "Life-sim skips are much lighter: they no longer stop to look things up partway through, which could send the whole skip to the AI four or five times, and they leave out the rules for wars, treaties and borders, and cities abroad, while your countries are at peace.",
        ],
      },
    ],
  },
  {
    // Homes and property (runtime/property.js; character.js settleProperties, withProjectOnProperty): the home he lives
    // in, values that move, letting, mortgages, company-held property and work that adds to a property.
    id: "2026-12-homes",
    kind: "major",
    date: "2026-12-15",
    channel: "beta",
    banners: [
      {
        theme: "homes",
        title: "Homes",
        subtitle: "A home to live in, a mortgage to pay, a flat to let",
        lead: "Property is now more than a price on your sheet. You live in one home, its value moves with the market, you can let it out, buy it with a mortgage, keep it in your company's name and build onto it. The game pays and charges all of it at every time skip.",
        sections: [
          {
            heading: "Where you live",
            icon: "flag",
            items: [
              "One property is your home: its card says so, and your Schedule's home follows it when you move.",
              "The people living there with you are on its card.",
            ],
          },
          {
            heading: "Values that move",
            icon: "star",
            items: [
              "Each property's value grows by itself over time, at the yearly rate the scenario sets.",
              "Its card shows what you paid and what it is worth now. Selling it pays you what it fetches.",
            ],
          },
          {
            heading: "Letting it out",
            icon: "people",
            items: [
              "Let a property and its tenant's rent is paid in at every time skip, with your other income.",
              "Sell it and the rent stops with it.",
            ],
          },
          {
            heading: "Mortgages",
            icon: "calendar",
            items: [
              "Buy with a deposit and a mortgage: you pay the deposit, and the monthly payment is taken at every time skip until it is paid off.",
              "Fall behind and the months add up on its card; after three, the lender comes after it in the story.",
              "Sell it and what you still owe is paid off first. Your worth counts each property at its value less what you owe on it.",
            ],
          },
          {
            heading: "In your company's name, and building on it",
            icon: "gear",
            items: [
              "A property held by one of your companies is bought, kept and let through that company's account, not your own money.",
              "A finished project of work on a property (a renovation, a security fit-out) is added to its card and raises its value.",
              "Work done in the story (a new kitchen, a home gym) is listed on its card too, each addition kept alongside the earlier ones.",
            ],
          },
          {
            heading: "A Properties tab",
            icon: "book",
            items: [
              "Your character sheet has a Properties tab: what your property is worth, what you still owe, what is yours after mortgages, and the rent coming in and the mortgages going out each year.",
              "A card for each property, your home first, with a warning for any mortgage you have fallen behind on.",
              "Edit a property yourself: your home, who lives there, the mortgage, its rate and years, the rent and tenant, how fast its value grows and the work done. The monthly payment is worked out for you.",
              "Tell your Advisor what you buy, rent out or build on in the chat, and it appears there.",
            ],
          },
        ],
      },
    ],
  },
  {
    // His stats easing back over short time skips too (runtime/person.js settlePersonDrift, driftFrom).
    id: "2026-12-stats-ease-back",
    kind: "minor",
    date: "2026-12-15",
    channel: "beta",
    banners: [
      {
        title: "Stats That Ease Back",
        items: [
          "Stats that ease back on their own over time, like Stress and how well known you are, now move in short time skips too.",
          "Before, a week or a few days was never enough for them to drop a point, so they stayed put.",
        ],
      },
    ],
  },
  {
    // The night on the scene screen (runtime/scene.js sceneTonight, nightLimit, sceneCounts, headsToSex; household.js
    // stageOf by partner, bands and attraction on her profile; bedroom.js finishes): sex played only there, by his stage,
    // her band and how attractive he finds her, and counted right.
    id: "2026-12-night-counted-right",
    kind: "major",
    date: "2026-12-15",
    channel: "beta",
    banners: [
      {
        theme: "afterHours",
        title: "The Night, Played Right",
        subtitle: "Every night on its own screen, by his stage, her band and her looks",
        lead: "Sex now plays only on the scene screen, never in the Advisor's chat. Each night follows his stamina stage, how many times he can go, her band and how attractive he finds her, and where he finishes is yours to choose. The night's count and your bedroom log come out right.",
        sections: [
          {
            heading: "Only on the scene screen",
            icon: "moon",
            items: [
              "The Advisor never plays sex in its chat: when it is about to begin, it stops there and the scene screen opens.",
              "When your message or the story is heading that way, a bar asks you: Play it on the scene screen, or No, carry on here if the game guessed wrong.",
              "The scene screen shows one set of bars: the scenario's bar line no longer turns up in the story's text too.",
            ],
          },
          {
            heading: "His stamina stage",
            icon: "flame",
            items: [
              "Every moment of the night is told his stage and what it means. In the Virgin Phase his bar climbs fast.",
              "After he finishes there is a short break, and he can go again, up to his stage's most a night: in Fate three in the Virgin Phase, four at Awakening, six at Mastery, no limit at Apex.",
              "When he reaches it, the night ends by itself and its summary is written.",
              "His stage grows faster with new partners: a night with someone new counts 1, with someone he has been with before ½.",
            ],
          },
          {
            heading: "Her band and her looks",
            icon: "heart",
            items: [
              "Each woman has a band on her card (in Fate: Virgin, Tight, Accommodating or Mature) and how attractive he finds her, from 1 to 10. The Advisor sets both, and you can change them on her card.",
              "Every moment of the night is told them: her band changes how she is in bed, strongly, and a woman he finds very attractive makes holding back harder.",
              "A woman in the first band moves up after her first night with him.",
            ],
          },
          {
            heading: "Where he finishes, and the count",
            icon: "star",
            items: [
              "Once he is close, the scene screen shows where he can finish as buttons. In Fate: inside her, inside her (anal), on her tongue, down her throat, on her breasts or on her back.",
              "Each night's summary adds the night up under labels you name in the Bedroom tab, and every practice belongs to one. Fate comes with six of them, and her card and the Advisor count all her nights the same way.",
              "The Lovers & Log tab counts each night under those labels too, plus her orgasms, so a new game's log has a column for each.",
              "Sex, oral and anal count once a night however many positions you go through; each finish and each of her orgasms counts every time.",
              "Stray code some AI models write at the end of a beat, such as tags in angle brackets, is cut from the story.",
              "A position you stay in for several moments counts once in the night's report, not once for every moment; where he finishes counts every time, in its own column of your log.",
              "Her orgasms in a scene go into her bedroom log's orgasm column.",
              "Your character's age is told plainly, so he is never written a year older than he is.",
            ],
          },
        ],
      },
    ],
  },  {
    // "It happened" in the Actions panel (runtime/actionEdit.js happenedOrder, AI/promptContext.js
    // buildHappenedOrdersBlock): what the player writes as done is told to the time skip as done.
    id: "2026-12-it-happened",
    kind: "minor",
    date: "2026-12-15",
    channel: "beta",
    banners: [
      {
        title: "It Happened",
        items: [
          "The Actions panel has an It happened switch: what you write is something that already happened, not something you try.",
          "The next time skip writes it as an event, as you wrote it, even when it is what other people did: a government, the press, MPs.",
          "Paste an [EVENT SUMMARY] from the Advisor and the switch turns on by itself, with its headline as the action's title.",
        ],
      },
    ],
  },
  {
    // Ventures that run themselves (runtime/ventures.js growthOf, businessTrade, managed): growth on their own, every
    // way of making money, staff, JAX running them; companies with their own accounts (runtime/character.js).
    id: "2026-12-ventures-run-themselves",
    kind: "major",
    date: "2026-12-14",
    channel: "beta",
    banners: [
      {
        theme: "engineRoom",
        title: "It Runs Itself",
        subtitle: "Ventures that grow, earn and hire on their own",
        lead: "Your channels, apps, games, shops and businesses now grow by themselves every time skip. Nothing fades because you were busy. Work on one, give it staff or ship an update and it grows faster. Set how each one makes money, let a company own it with its own bank account, or hand it to JAX and never hire, fire or market by hand again.",
        sections: [
          {
            heading: "Growing on its own",
            icon: "leaf",
            items: [
              "Once out, a venture finds new people every time skip, more the better it is, and faster with rising momentum, a promo or a release out. It slows as it reaches everyone it can.",
              "Your work makes it grow faster: plans in the Week Planner, routines that name it, its staff, or telling the Advisor you spend the week on it. Skipping it costs you nothing.",
              "A routine counts as often as it comes round: a daily one is seven sessions a week.",
              "In the Week Planner, ↻ on a plan makes it a routine on the days you planned it, so you never fill it in again, and Copy my last week copies your last week with plans in it, even after a week you skipped.",
              "Nothing fades because you did nothing. Only something in the story (a scandal, a rival, you giving up) makes one fade.",
              "Each venture shows how much it grows a month at this pace.",
              "The more it costs to join, the fewer sign up: a free app or a cheap game grows freely, an expensive club or gadget slowly.",
              "What the time skip's story says about a venture's members, users or sales is the number on its card.",
              "When the story fills a venture up (a full room, a sold-out list, a waitlist), it stops growing there until the story opens it again.",
            ],
          },
          {
            heading: "Every way to make money",
            icon: "note",
            items: [
              "Any venture can make money any way you set: ads, a price to buy once, a subscription that some of its users pay, and orders. The store's cut comes off sales, subscriptions and orders.",
              "One product is one venture: a new tier or a price is a change to it, never a second venture.",
              "A subscription with no share set for who pays it counts the usual 5% of users.",
              "Whatever you ship is a release. When it comes out it grows the venture faster, adds a point of quality and sets it rising.",
              "A release counts once: told again in a later time skip, even in other words, it is still the same release.",
              "The last time skip shows what each line brought in, and what wages and costs took out.",
            ],
          },
          {
            heading: "Staff, and JAX",
            icon: "people",
            items: [
              "Ventures can have staff, paid every time skip. A business that takes orders serves only what its staff can, and anything else grows faster with them.",
              "Hand a venture to JAX and every time skip it ships an update every two weeks, hires and lets staff go as its orders need (only what the money can pay), and keeps a promo running. Your prices stay yours.",
              "What JAX did shows on the venture after each skip. Take it back whenever you like.",
            ],
          },
          {
            heading: "Companies with their own accounts",
            icon: "book",
            items: [
              "A company on your Character sheet can have its own business account. The ventures it owns pay into it and their costs, wages and promo come out of it, never your Fortune.",
              "Pay yourself and Put money in move money between you and it. The Advisor can charge a purchase to the company too.",
              "Choose who owns each venture: you, one of your companies, one of your identities, or someone else.",
              "Make yourself or your friends directors of a company, each with a salary it pays every time skip from its own account. Your salary goes into your Fortune.",
              "The phone's Bank app now counts your salary, rent and bills in what comes in and goes out each year.",
              "A company's income now counts what its ventures pay it, it shows as running once they start paying in, and its worth shows only once you set one.",
            ],
          },
        ],
      },
    ],
  },
  {
    // Cash on him apart from his bank (runtime/character.js cash lines, cash businesses, turf paid in cash), the
    // Identities tab (GameUI/identityTab.jsx) and each identity's own Advisor chat (advisorThreads.js identityChatOf).
    id: "2026-12-cash-and-identities",
    kind: "major",
    date: "2026-12-14",
    channel: "beta",
    banners: [
      {
        theme: "doubleLife",
        title: "A Double Life",
        subtitle: "Cash in your pocket, and lives of your own",
        lead: "Your money is now in two places: the bank, and the cash on you. Crime pays in cash, never into your account. And your secret identities get a tab of their own: become one, and his money, his gear and his enemies are what you live with, until you are yourself again. Each can have a chat of its own, played as him from start to finish.",
        sections: [
          {
            heading: "Cash and the bank",
            icon: "book",
            items: [
              "The Wealth tab shows what is in the bank and the cash on you. The phone's Bank app shows the cash too.",
              "You pay by card, unless it is something people pay in cash or you say so. Take money out, put it in, or lose it, and the Advisor keeps count.",
              "Turf and any business set to Paid in cash, on the Character screen or the Ventures tab, pay into your pocket, or the pocket of the identity that runs it, never into your account. Its costs are paid from the same pocket.",
              "What you are worth counts your cash with the rest.",
              "In new Fate games you start with a little of your money as cash on you. Crime pays you in notes, and paying thousands in cash into your bank at once catches the authorities' eye.",
            ],
          },
          {
            heading: "The Identities tab",
            icon: "star",
            items: [
              "Your secret identities have their own tab beside the ledgers. Press Become and you are him: everyone sees and hears him, not you.",
              "While you are him, what you buy, spend and earn is his: his bank, his cash, his gear. The tab shows them, with his businesses and turf, who hates him and who knows of him.",
              "Wear and take off his gear there. Be yourself takes the mask off.",
            ],
          },
          {
            heading: "A chat for each of them",
            icon: "flame",
            items: [
              "His chat opens an Advisor chat kept for that identity alone. Everything there is played as him, and the game runs the same as in your main chat.",
              "Talking in his chat puts him on; talking in your main chat takes him off again. What happens in one reaches the other only as far as the world would carry it.",
            ],
          },
        ],
      },
    ],
  },
  {
    // character.js spend and earn lines; socialFeed.js personPlayerRules keeps his private life off Rostra.
    id: "2026-12-small-spends-and-privacy",
    kind: "minor",
    date: "2026-12-14",
    channel: "beta",
    banners: [
      {
        title: "Every Pint Counts, and Your Life Stays Yours",
        items: [
          "Money you spend or earn without buying or selling anything (a pint, a taxi, a meal, a bet you win) now comes out of or goes into your Fortune, with a line on your ledger.",
          "Spent under one of your identities, it comes from that identity's own account.",
          "Rostra keeps your private life private: your texts, calls, plans and family are never posted about or hinted at by anyone unless the story made them public.",
          "For scenario makers: a scenario's priority rules now bind the Advisor's chat too, not only time skips and events.",
          "In Fate, the Advisor never tells you what you can or can't do and never steps out of the story: everything you type is your character, unless you start a message with OOC:.",
        ],
      },
    ],
  },
  {
    // Plans played as an identity (runtime/character.js skipIdentitiesBlock with the period's plans and routines).
    id: "2026-12-identity-plans",
    kind: "minor",
    date: "2026-12-14",
    channel: "beta",
    banners: [
      {
        title: "Nights as Your Other Self",
        items: [
          "A plan or routine that names one of your secret identities (\"Patrol Hackney as Nightshade\") is now played as that identity at the time skip, never as you.",
          "What happens there is theirs: their deeds, their fame and the enemies they make. Only real evidence ties it back to you.",
        ],
      },
    ],
  },
  {
    // Businesses on the Ventures tab (runtime/ventures.js kind "business": orders, price, cut, capacity, market, promo),
    // paid by the game each skip; Catch up (runtime/storyDate.js, GameUI/catchUp.jsx) when the chat's story is ahead.
    id: "2026-12-businesses",
    kind: "major",
    date: "2026-12-14",
    channel: "beta",
    banners: [
      {
        theme: "tillRoll",
        title: "Open for Business",
        subtitle: "Businesses that run themselves",
        lead: "A business you start now counts its customers and their orders, and every time skip the game works out what they made and pays it into your Fortune, less its promos and running costs. It grows as fast as you can feed it. What holds it back is the world: staff, the people it can reach, and money.",
        sections: [
          {
            heading: "Real numbers",
            icon: "book",
            items: [
              "Ventures has a new kind, Business: its customers, how often each orders, the average order and your share of it, what it can serve a week and how many people it can reach.",
              "Each time skip pays your share of its orders and takes its promo and running costs, and the Advisor tells the story by the same numbers.",
              "Run it as a business turns a venture you have already started into one, keeping its customers: games and apps too.",
              "Sell a product: a price to buy once (a game at £2.99, a gadget, a book), what each costs to make and the share the store keeps. Every new customer is a sale. Plan its launch as a release and it goes on sale that day.",
              "Owned by decides whose money it is: yours or your company's; one of your identities', paid into that identity's account and never tied to you; yours and someone else's together; or someone else's, like your wife's café, run by her and yours only by the share you set.",
            ],
          },
          {
            heading: "Grows as fast as you feed it",
            icon: "star",
            items: [
              "It runs without you, with its staff and regulars. Plan work on it in the Week Planner, run a promo or raise its quality to make it grow faster.",
              "If you know things from beyond your time, they count in full: what you build with them can grow many times over in a week.",
              "A business you found waits as Setting up and earns nothing until the story opens it; one you buy runs at once. Prices and values are kept to what things really cost.",
              "Orders past what it can serve are lost, so take on staff. Once it has reached everyone it can, take it somewhere new. If your Fortune runs dry, its bills go unpaid, and that shows.",
            ],
          },
          {
            heading: "Your word, when you want it",
            icon: "flame",
            items: [
              "In Fate, EVENT > followed by what happens makes it happen as you wrote it, numbers and all: nobody in the story argues.",
              "The Advisor now knows the Cheats tools too: the GM Console and the Event Editor.",
              "LAUNCH > with the product, what it is and its price puts it on sale in one line, set up with its price, the store's share and its launch day.",
              "JAX does what you ask without lecturing: what it files goes through, its marketing reaches exactly the right people, and the next time skip shows how far it got.",
              "After a time skip the Advisor tells you, in a line, how each of your businesses did.",
            ],
          },
          {
            heading: "The story and the clock agree",
            icon: "calendar",
            items: [
              "When the Advisor's story has gone days ahead of the game's clock, the chat and the Week Planner say so, with Catch up.",
              "Catch up skips time to the story's date, keeping to what the chat already told, so your plans, texts and businesses land on the right days.",
            ],
          },
        ],
      },
    ],
  },
  {
    // The scene screen (GameUI/scene.jsx, runtime/scene.js): a view of the Advisor's conversation while a scene is under
    // way; the Bedroom's own bar (bedroom.js bar); texts held during a scene (phoneTexts.js sceneHoldsTexts).
    id: "2026-12-scene-screen",
    kind: "major",
    date: "2026-12-14",
    channel: "beta",
    banners: [
      {
        theme: "nightTrack",
        title: "A Night on Its Own Screen",
        subtitle: "The scene screen",
        lead: "A scene now plays on its own screen from start to finish: the story large in the middle, how far the night has got, his and her bars, and everything you can do in a tap. It plays by your own Bedroom rules, and when it ends, one summary goes to the Advisor.",
        sections: [
          {
            heading: "The night, at a glance",
            icon: "heart",
            items: [
              "A track across the top: Setting the mood, Getting close, Together, The peak and Afterwards.",
              "His and her bars fill as the night goes on, and their hearts beat faster as they climb.",
              "Your own yellow bar: name it on the Bedroom tab and say what moves it, and the Advisor moves it each beat.",
            ],
          },
          {
            heading: "Everything in a tap",
            icon: "flame",
            items: [
              "His choices as buttons, his voices, the positions with the ones she likes marked and her limits locked, Let her lead, or type your own move.",
              "Her move: when she takes the lead, a card asks you to go along or steer it.",
              "Hold back, the pace (slow, steady or intense) and protection, sent with every move.",
            ],
          },
          {
            heading: "Her, and what's at stake",
            icon: "people",
            items: [
              "Her side shows what she likes and won't do, moments she remembers from your nights, the chance of a pregnancy, and for a woman with a partner, how likely it is he finds out.",
              "His stage and how far it is to the next one.",
              "With several women, each has her own bar and colour, her move says whose it is, and her side has a chip for each: tap one to see her, or Focus on her to turn his attention to her.",
            ],
          },
          {
            heading: "Start, play, finish",
            icon: "book",
            items: [
              "Just ask for it in the Advisor's chat (\"sex\", \"sleep with Clem\", \"take her to bed\") and it opens on the scene screen with the woman in the story, or your current partner. It also starts by itself when the story begins a scene, from SEX >, Start a scene in the header, her card, or Start the night on today's date in your week.",
              "The scene picks up where the chat left off, and a card in the chat shows the night while it lasts: tap Open to go back to it.",
              "Every position, and every time someone peaks, is counted as you play, so the night is filed exactly as it went. End scene, or Play the rest of the night, puts the summary and the counts in the chat, and the night on the Household log, her card and your sheet, with Undo.",
              "When she loves something, Add to what she likes puts it on her profile there and then.",
              "Each beat appears as it is written, and your move shows the moment you tap. A save keeps a scene part-way through, Back to chat and Continue in the scene step out and back in, and nobody texts you while it lasts.",
            ],
          },
        ],
      },
    ],
  },
  {
    // Skip to his next plan (runtime/schedule.js nextPlan, GameUI/time.jsx): a skip to the morning of its day.
    id: "2026-12-skip-to-next-plan",
    kind: "minor",
    date: "2026-12-14",
    channel: "beta",
    banners: [
      {
        title: "Skip to Your Next Plan",
        items: [
          "The Timeline has a new button when your week planner has something coming up: Skip to your next plan, with what it is and the day.",
          "It skips to the morning of that day and leaves the plan for you to play, instead of letting the time skip play it for you.",
        ],
      },
    ],
  },
  {
    // Fewer, better texts (the owner, 2026-12-14): runtime/phoneTexts.js waitingOnHim, one text a person a skip, and
    // the phoneText task asked for a real reason only; Fate's idle diplomacy off.
    id: "2026-12-quieter-phone",
    kind: "minor",
    date: "2026-12-14",
    channel: "beta",
    banners: [
      {
        title: "A Quieter Phone",
        items: [
          "People now text you only when they have a real reason: a plan with you, a night coming, news, an answer they owe you or a birthday.",
          "Nobody texts twice before you answer, unless three days go by.",
          "Nobody texts while the story has you with someone in person.",
          "A time skip brings at most one text from each person, the people closest to you first.",
          "People who text you know when you have finished your studies, so nobody asks about a term you no longer have.",
          "In Fate, everyone, your inner voices too, now speaks plainly: no riddles, invented labels or lines chopped up with dashes.",
          "In Fate, countries no longer write to you between time skips, and a message from someone in your life comes to your phone, never to Diplomacy as if from your country.",
        ],
      },
    ],
  },
  {
    // His powers in play (review, 2026-12-13): time skips see his secret powers (runtime/character.js
    // skipCharacterBlock), uses named in a reply are recorded (powerUsesNamed), a power's effects are applied by the
    // game (runtime/powerEffects.js), the sheet shows one a line; Fate's Ring control narrowed to the ring's powers.
    id: "2026-12-powers-in-play",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "Your Powers Work",
        items: [
          "Time skips now know your secret powers and use them: a week of study, a fight or an injury goes the way your gifts say, and the world still never learns of them.",
          "When a reply tells of you using a power by name, the game records the use itself, so \"last used\" on your Character sheet is right.",
          "A power can now set what the game applies, such as \"stress rises ×0.5\" or \"learning ×2\". Your stats and your studies follow it.",
          "In Fate, your always-on gifts always work in full. Ring control only affects how finely the ring's own powers come out, and even at its lowest they still work.",
        ],
      },
    ],
  },
  {
    // Ages that keep up with time (runtime/ages.js, people.js settleAges): a People card's born, and the household's
    // typed ages brought up to date from it.
    id: "2026-12-ages",
    kind: "minor",
    date: "2026-12-14",
    channel: "beta",
    banners: [
      {
        title: "Everyone Grows Older",
        items: [
          "People cards now have a Born box: a date, a year, or just their age now. The card shows how old they are today.",
          "Ages on the Household Roster and on profiles now go up with time, instead of staying what was first typed.",
          "An age typed once, on a card or by the story, is remembered as a birth year, and the Advisor and time skips are told everyone's age as it is now.",
        ],
      },
    ],
  },
  {
    // Person stats the game moves itself each time skip (runtime/person.js settlePersonDrift); Fate's drift rules.
    id: "2026-12-stats-drift",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "Your Stats Move With Time",
        items: [
          "In Fate, your Stress now eases by itself over quiet weeks, without the Advisor having to remember it.",
          "Suspicion and Public Profile fade slowly while nothing new feeds them, so an old slip-up doesn't follow you forever.",
          "When your money runs out and bills go unpaid in a time skip, your Stress rises with them.",
        ],
      },
    ],
  },
  {
    // One record of each person (runtime/people.js syncPeople): the People card, the household's contacts and
    // profiles, and the phone kept in line.
    id: "2026-12-one-list-of-people",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "One record for each person",
        items: [
          "Everyone in your life now has a card on the People screen, including the people in your Household records and on your phone. A card you remove stays removed.",
          "Notes, where you met and how things stand between you are kept once. Change them on the card, the contact or the profile, and they change everywhere.",
          "The Advisor, time skips and your phone all read the same record, so nobody is remembered two different ways.",
          "Each card shows when you met, since when you have known them, when you last saw or texted them, and which other lists they are on.",
          "Old saves keep everything: what each list said about a person is joined into one record.",
          "Texts from \"Mum\", \"Dad\" or \"Nan\" on your phone now go to that person's card and conversation, and a separate \"Mum\" conversation joins hers, in the order the texts were sent."
        ],
      },
    ],
  },
  {
    // The start form's {player}, {firstname} and {surname} (runtime/startForm.js withPlayerName).
    id: "2026-12-start-form-name",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "Start forms know your name",
        items: [
          "For scenario makers: a start form can now use {player}, {firstname} and {surname} in its intro, its choices and its record lines. The game fills them in with the name the player typed on the start screen.",
          "For example, \"Martin {surname}\" gives the player's father the player's own surname, whatever name they chose.",
          "A start choice can now file up to 24 records. Past 12, the extra lines used to be dropped without a word; the form check now warns you if you go over 24."
        ],
      },
    ],
  },
  {
    // Regular money on his sheet (runtime/character.js regularFor), and a skip that wrote none of his record lines read
    // again for them (AI/main.jsx checkSkipForRecords).
    id: "2026-12-regular-money",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "Your money keeps moving",
        items: [
          "Regular money: a new list on your Character screen's Wealth tab for money that comes in or goes out on its own, like a student loan, an allowance, rent, bills or living costs. Every time skip pays and charges it for the days it covers.",
          "If you have none set up, the Advisor and the time skip are asked to add what your life plainly has. You can also add, change or remove entries yourself.",
          "Time skips that tell of your life but forget to record it are now read a second time, the way the Advisor's replies are. Money you spent, exam results, people you met and changes in your relationships get saved instead of lost."
        ],
      },
    ],
  },
  {
    // Studies finish on their end date (runtime/character.js settleCharacterPeriod); routines counted over the days they
    // ran (runtime/schedule.js settleRoutines).
    id: "2026-12-studies-end",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "Courses end when they end",
        items: [
          "Your studies now end on their end date: a course or degree still marked as attending after it ends is marked finished at the next time skip. That skip is told, so it can show your exams, results or graduation and record how it went.",
          "The time skip is also asked to end routines that were only for those studies, like lectures or revision.",
          "Routines are now counted only over the days they actually run. One that has ended no longer shows as \"0 of 21\" in Your week."
        ],
      },
    ],
  },
  {
    // Fate's Bedroom: no stock line for a first reaction (server/seed/bundled/fate/scenario.json).
    id: "2026-12-fate-own-words",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "Fate: in her own words",
        items: [
          "In Fate, the women you're with no longer all react with the same stock line the first time things get intimate. Each reacts in her own way and her own words.",
          "This applies to new Fate games. In a game you've already started, change the First sight line on your Bedroom tab, under His body.",
          "A Trouble First start no longer opens with a mugging every time. The trouble on his first day is made up fresh for each game, to fit where he lives."
        ],
      },
    ],
  },
  {
    // "Your week": his own period on one card, at the top of a time skip's events (runtime/recap.js, GameUI/YourWeek.jsx).
    id: "2026-12-your-week",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "Your week",
        items: [
          "After every time skip, a Your week card sits at the top of that period's events. A longer skip gets Your fortnight or Your month.",
          "It shows where you were and for how long, which of your plans went ahead and how each went, what your routines kept up, and how your own stats moved.",
          "It also shows the money in and out, the people whose lives touched yours, and your nights.",
          "It's open for the newest skip. Older skips keep theirs too: turn back to them with the arrows at the top of the panel. Click the title to fold it."
        ],
      },
    ],
  },
  {
    // Week Planner plans for the skip's first day are played (runtime/schedule.js), and the two records checks of one
    // reply no longer both file (AI/recordCheckState.js).
    id: "2026-12-plans-and-records-fixes",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "Fixes to plans and records",
        items: [
          "The Week Planner now offers Work on for each of your ventures: your channels, apps and businesses.",
          "Plans you make in the Week Planner for today are now played by your next time skip, instead of being left waiting on a day that has passed.",
          "When the game checks the Advisor's reply for records it forgot to save, the reply's own \"Check this message for records\" now waits for it. Running both at once saved things twice, like a flight bought twice or a tutorial played twice.",
          "What the automatic check saves now shows under the reply it came from, with its Undo.",
          "Plans for the day a time skip lands on are now left for you to play, instead of the skip playing them out before you get there.",
          "A time skip's events now end the day before the date you skip to, so you arrive at the start of that day with it still to play.",
          "A model that writes its answer in its own call format instead of the game's (Gemma through Ollama does) is now read the first time, instead of failing and being asked again.",
          "A People card no longer says \"not met yet\" once you have met them, and a contact's status is never cut off mid-word. Where you met a lover now shows on her card too, and long lines on your Character sheet, such as a job's hours, end at a word instead of mid-word.",
          "A person's notes no longer pile up when a reply writes to their card, contact and profile at once: the fullest note is kept."
        ],
      },
    ],
  },
  {
    // A sex scene begun without SEX > stops where it begins instead of being played through (runtime/bedroom.js).
    id: "2026-12-scenes-wait-for-you",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "Scenes wait for you",
        items: [
          "A sex scene that starts on its own in the story, without SEX >, no longer plays out to the end in one reply.",
          "It now stops the moment it begins and gives you your choices. From your next message it plays out stage by stage, by the rules on your Bedroom tab.",
          "SEX > and AUTO > work as before.",
        ],
      },
    ],
  },
  {
    // In a game played as one person, him and his world on the map (Map/LifeLayers.jsx, runtime/lifeOnMap.js), and
    // the Find me button by the map switch.
    id: "2026-12-life-on-the-map",
    kind: "major",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        theme: "lifeOnMap",
        title: "You, on the map",
        subtitle: "Where you are, and everything that's yours",
        lead: "When you play as one person, the map now shows where you are today and where your life happens: your homes, your cars, your businesses, where you study and work, and the people around you.",
        sections: [
          {
            heading: "Where you are",
            icon: "map",
            items: [
              "A marker with your initial sits where your schedule puts you today, at home or away on a trip.",
              "Press Find me by the map switch to fly straight to yourself. A game that opens with you out of view flies to you.",
              "Click your marker to open your character screen.",
            ],
          },
          {
            heading: "Your world around you",
            icon: "people",
            items: [
              "Your homes, cars, businesses, school and workplace show as small badges where they are.",
              "Your inner circle, friends and secret agents show where they're posted. Click one to open your circle.",
              "Zoomed out, they're counted together, and what's near you is counted on your own marker. Click a count to zoom in.",
            ],
          },
          {
            heading: "Nothing to fill in",
            icon: "note",
            items: [
              "It all comes from what the game already keeps: your schedule, your character sheet and your circle.",
              "If the map can't find a place, like a house with no town given, the Advisor pins it to where it really is, once, and the game remembers it.",
            ],
          },
        ],
        button: "Show me",
      },
    ],
  },
  {
    // The Advisor's drawer never scrolls itself out of reach (GameUI/advisor.jsx).
    id: "2026-12-advisor-stays-put",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "The Advisor panel stays put",
        items: [
          "Typing in the character setup form no longer pushes the Advisor's header and the form's first questions off the top of the screen.",
          "If the form says an answer is missing, you can always scroll up to it.",
        ],
      },
    ],
  },
  {
    // The start form scrolls on its own above the Advisor's conversation (GameUI/advisor.jsx).
    id: "2026-12-start-form-scrolls",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "Setting up your character: the form scrolls",
        items: [
          "The form you fill in to set up your character at the start of a game now scrolls on its own, so you can reach every question and the Send button however long it is.",
          "The conversation with your Advisor stays in view below it.",
          "Fixed: a long form could fill the panel and run off the bottom, out of reach."
        ],
      },
    ],
  },
  {
    // Ventures (runtime/ventures.js; the Character sheet's Ventures tab, GameUI/ventures.jsx), with its own look
    // (themes/Ventures.jsx).
    id: "2026-12-ventures",
    kind: "major",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        theme: "ventures",
        title: "Ventures",
        subtitle: "Start a channel. Make a game. Grow it.",
        lead: "Start a YouTube channel, make a mobile game, launch a podcast, release music, write a book or open a shop. The game keeps its audience and pays you what it earns, and it grows by the work you put in.",
        sections: [
          {
            heading: "Start something",
            icon: "star",
            items: [
              "A new Ventures tab on your Character screen. Start one there, or tell the Advisor what you want to make.",
              "Each one has its stage, from an idea to launched, growing and big, plus its audience, quality and momentum.",
              "Plan releases: a video, an episode, an update, a single. The next time skip puts them out on their day and says how each did."
            ],
          },
          {
            heading: "Grow it",
            icon: "calendar",
            items: [
              "The Week Planner offers Work on, for each of your ventures. The time you put in is what grows it, along with its quality and your skills.",
              "Growth is real: a new channel starts small, most releases do steadily, and now and then one takes off.",
              "Leave one alone and it slowly loses its audience. Three time skips with nothing done and it starts to fade."
            ],
          },
          {
            heading: "Get paid",
            icon: "gear",
            items: [
              "Every time skip pays what each venture earned into your Fortune, worked out from its audience, and takes out its running costs.",
              "See what each one brings in a month and how its audience has gone over the last skips.",
              "Every change can be undone from the history of changes."
            ],
          },
        ],
        button: "To my ventures",
      },
    ],
  },
  {
    // The Week Planner (GameUI/weekPlanner.jsx; its plans are the Schedule's, runtime/schedule.js), with its own look
    // (themes/WeekPlanner.jsx).
    id: "2026-12-week-planner",
    kind: "major",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        theme: "weekPlanner",
        title: "The Week Planner",
        subtitle: "Plan your days. The time skip plays them out.",
        lead: "A new Week Planner in the bottom bar lays out the coming week, morning to night. Fill the squares with what you'll do, and the next time skip plays out every plan and tells you what came of it.",
        sections: [
          {
            heading: "Plan your week",
            icon: "calendar",
            items: [
              "Tap a square to plan it: your lectures and study, shifts at work, your routines, seeing friends and the people in your life, dates, training your powers, or anything you type.",
              "Your regular schedule shows above each day, so you plan around it.",
              "Plan this week or next, copy the week before in one tap, or clear it and start again."
            ],
          },
          {
            heading: "The skip plays it out",
            icon: "star",
            items: [
              "Every plan happens on its day unless something in the story gets in the way, and the time skip says what came of each one.",
              "What you do counts: studying and training move your stats, time with someone changes how they feel about you, and money spent or earned moves your Fortune.",
              "Under Last time you see each plan ticked or missed, with what happened."
            ],
          },
          {
            heading: "Everywhere you are",
            icon: "people",
            items: [
              "The Advisor sees your plans and can add one when you arrange something in a chat, like dinner on Friday.",
              "The people you plan with know about it: plan dinner with a friend on Friday and their chat and texts expect it.",
              "Plans show on your Schedule and your phone's calendar, and every change can be undone from the history of changes."
            ],
          },
        ],
        button: "To the Week Planner",
      },
    ],
  },
  {
    // Rule sections sent only when needed (runtime/ruleSections.js), and Fate's rules trimmed with them.
    id: "2026-12-rules-only-when-needed",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "Faster replies: rules sent only when needed",
        items: [
          "A scenario's rules can now mark sections the AI only needs some of the time, so every message carries less and replies come back faster.",
          "A section headed with [START ONLY] is sent until your game has started, then never again: the setup instructions for your first message, for example.",
          "A section headed with [WHEN NAMED: a, b, c] is sent in full only when one of those names comes up in the chat or the latest events. The rest of the time only its \"In short:\" lines go.",
          "Fate and Fate: Oxford use them: their chat rules on an ordinary message drop from about 39,000 characters to 22,000, and their world rules on each time skip from 16,500 to 13,400. Their record-keeping rules are shorter too, and no longer file a job as a business.",
        ],
      },
    ],
  },
  {
    // The People column on the Inner Circle screen (runtime/circle.js, GameUI/circle.jsx).
    id: "2026-12-people-in-your-life",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "People in your life",
        items: [
          "The Inner Circle screen has a fourth column, People, for everyone else in your life: a teacher, a boss, a colleague, a neighbour, a rival.",
          "Each card says who they are, where you know them from, how they get on with you (Hostile, Cold, Neutral, Warm or Close) and why, when you last saw them, and what's happened between you.",
          "The Advisor adds them as they come up in your story, and time skips move how they feel about you as events go: ace the exam and your teacher warms up, skip shifts and your boss goes cold.",
          "They're not yours to command: they live their own lives, and when you talk to them or they text you, they act the way their card says they feel.",
          "Add one yourself with + Add, or tell the Advisor: PERSON > name, who they are, how they get on with you.",
        ],
      },
    ],
  },
  {
    // Fate never written over once edited (server/bundledScenarios.js); the renamed app carries the old library over
    // on its first start (electron/carryOver.cjs).
    id: "2026-12-fate-and-saves-kept",
    kind: "minor",
    date: "2026-12-13",
    channel: "beta",
    banners: [
      {
        title: "Your Fate and your saves are safe",
        items: [
          "If you've edited Fate yourself, a game update never writes over it. The new version is added beside yours as \"Fate (latest version)\" instead, and kept up to date while you leave it as it is.",
          "A Fate you haven't touched still updates itself as before.",
          "The first time you open the renamed Open Historia Fate app, your games, scenarios and map from the old Open Historia folder are copied in, so nothing looks missing. The old folder is left exactly as it was.",
        ],
      },
    ],
  },
  {
    // Secret identities that work like one (runtime/character.js, identityCards.jsx), affairs kept in depth and the
    // Architect's Shadow Ledger (runtime/affairs.js, affairsTab.jsx). Its look: themes/ShadowLedger.jsx.
    id: "2026-12-shadow-ledger",
    kind: "major",
    date: "2026-12-12",
    channel: "beta",
    banners: [
      {
        theme: "shadowLedger",
        scene: "masks",
        title: "Other Men",
        subtitle: "Become someone else",
        lead: "Your secret identities are real people now. Put one on and the world sees him, not you: his face, his voice, his name and his money.",
        sections: [
          { heading: "Become him", icon: "eye", items: [
            "Each identity on the Character screen has a Become button, and AS > Name in the chat does the same. AS > me brings you back.",
            "While you wear one, everyone you meet sees and hears that man, and a badge over the chat shows who you are.",
          ] },
          { heading: "A life of his own", icon: "book", items: [
            "Each identity has its own look, voice, fame and money, kept apart from yours.",
            "A business or anything bought in his name is his: paid from his account, and earning into it.",
            "Rostra posts made while you wear him come from his account, never yours.",
          ] },
        ],
      },
      {
        theme: "shadowLedger",
        scene: "ledger",
        title: "The Shadow Ledger",
        subtitle: "Every thread, written down",
        lead: "Affairs are kept in full on the Household's new Affairs tab, and the Architect keeps a ledger of the families your children are raised in, on the Character screen beside the Warlord's and the Paragon's.",
        sections: [
          { heading: "Affairs", icon: "people", items: [
            "Each affair has a card: how it stands with every change dated, her partner and what he knows, and who you keep it from.",
            "Children from an affair stay filed under it, from the pregnancy to the birth and after it ends.",
            "A woman can give you money every week, month or year, paid by the game into your Fortune or one of your identities.",
            "When you talk to her, she knows how the affair stands: paused, over or found out, and what her partner knows.",
          ] },
          { heading: "The Architect", icon: "chess", items: [
            "Mark an affair as Warlord, Architect or Paragon, and that voice speaks of it.",
            "The Shadow Ledger, on the Character screen, shows the Architect's families, where they stand, what they reach and the children raised there.",
            "Add an affair yourself from the Affairs tab, or let the story bring one.",
          ] },
        ],
      },
      {
        theme: "shadowLedger",
        scene: "war",
        title: "The Warlord's Ledger",
        subtitle: "Who crossed him, and what he holds",
        lead: "The Character screen has a new Warlord's Ledger tab: every enemy he has made and every piece of turf he holds, kept as carefully as his affairs.",
        sections: [
          { heading: "The Blood Roll", icon: "swords", items: [
            "Each enemy has a card: who they are, what they did to him, what he has taken from them and who stands with them.",
            "Every feud is dated stage by stage, from crossing him to war, and on to broken, bowed or over.",
            "Talk to an enemy and they know where they stand with you, and whoever runs a piece of turf for you knows it too.",
          ] },
          { heading: "Turf", icon: "flag", items: [
            "Each place he holds has a card: what and where it is, who runs it for him, and who is trying to take it.",
            "Turf pays every time skip while it is held or contested, into his Fortune or the identity that runs it. Lost turf pays nothing.",
            "The world never ties turf an identity runs back to you.",
          ] },
        ],
      },
      {
        theme: "shadowLedger",
        scene: "light",
        title: "The Paragon's Ledger",
        subtitle: "What he brings to the world",
        lead: "A Paragon's Ledger tab joins the Character screen: the inventions, papers, cures and books he gives the world, and the movements that grow from them into parties.",
        sections: [
          { heading: "Gifts", icon: "sun", items: [
            "Give the world an invention, a paper, a cure, a book or a work of art, or something you discovered on the Science tab.",
            "Put your own name on it, an identity's, someone fronting for you, or nobody's. The further ahead of its time it is, the more people ask how its maker knew.",
            "Give it away, or patent or license it and it pays you every time skip. Watch the countries that take it up grow.",
          ] },
          { heading: "Movements", icon: "people", items: [
            "Found a movement with its own creed, face and leader, and watch it spread country by country, each change dated.",
            "A movement can become a real party in a country's politics, winning support and seats, and even government.",
            "The people who front your gifts or lead your movement know their part when you talk to them.",
          ] },
        ],
        button: "Open the ledger",
      },
    ],
  },
  {
    // The review fixes of 2026-12-12: texting (phoneTexts.js, rulesAbout.js), and what follows in this batch.
    id: "2026-12-fixes",
    kind: "minor",
    date: "2026-12-12",
    channel: "beta",
    banners: [
      {
        title: "Fixes and Polish",
        items: [
          "Fate now comes with the game: it is in your Scenarios from the start, with nothing to import, and it updates itself whenever the game does.",
          "In Fate, JAX speaks only when you talk to it: no more warnings or comments in the middle of a conversation.",
          "In Fate, what you do within reach just happens: no paperwork, no cards to approve, no waiting for a time skip. And people talk like people: friends just answer, without a joke and a demand in every message.",
          "When the story tells of money spent or earned but the Advisor forgets to record it, the check for missed records now catches it, so your Fortune keeps up. What it finds is no longer lost if you start a time skip while it is still checking.",
          "People text him more often now, for all the everyday reasons people text, and a different person each time where they can.",
          "In the phone's Settings, Often is about every 8 minutes of play, Sometimes every 15 and Rarely every 40.",
          "Texts are quicker and cheaper: a reply is told only the part of the scenario's rules about that person and the latest news, not everything.",
          "What you have read on the phone and your wallpaper are kept with the game, so they follow you to any device.",
          "On a phone screen, the Character screen opens from a new Character app on his phone.",
          "Time skips now remember his household: pregnancies run to their due dates, secrets stay kept, and the people in his life carry on.",
          "What a routine built fades slowly once you stop it, never below where it started. The Character screen marks what is fading, and the Schedule has a switch to turn it off.",
          "Date fields open on the game's date, not today's real one, and new records start on the game's day.",
          "When you play one person, the Advisor no longer shows up in the phone's Messages as if it were someone texting him. It stays on the dock.",
          "Texts and the story now agree: people text knowing what is going on in his day, and the story keeps to what they texted.",
          "The phone's Maps shows his places on the game's own map: tap a place, or Show where he is, and the map goes there.",
          "His family in the Inner Circle are no longer marked as gone quiet after a time skip. Only the people working for him are, or family you give orders to.",
          "When you play one person, opening his own card no longer asks the AI to rate an army and an economy he does not have.",
          "Texts count as hearing from someone: a friend who texted him is no longer reported as gone quiet.",
          "The Household settings have a switch for the keeper's letters after each time skip. In Fate it starts off, so JAX is just JAX.",
          "Checking the Advisor's replies for missed records runs far less often, only when a reply shows real signs of a change.",
          "Open Historia Fate now installs as its own game, beside Open Historia, and updates itself.",
          "The Advisor always knows his body as the Bedroom describes it, so it no longer makes it up when a scene begins on its own.",
          "New people get names of their own: the story knows every name already in his life and never hands one out twice.",
        ],
      },
    ],
  },
  {
    // Texts on his phone with the people in his life, and texts from them (runtime/phoneTexts.js, phone.jsx).
    id: "2026-12-phone-texts",
    kind: "minor",
    date: "2026-12-12",
    channel: "beta",
    banners: [
      {
        title: "Texts",
        items: [
          "Text the people in his life right on his phone: tap the text button on anyone in Contacts. They answer as who they are to him, his mum as his mum, his boss as his boss.",
          "They text him first too, now and then while you play: family, friends, partners, and people from his work or school. A pop-up shows who it's from.",
          "Time skips can bring texts as well, from what happened in that time.",
          "Choose how often people text him in the phone's Settings: Often, Sometimes, Rarely or Never.",
          "Rostra and Diplomacy work just as before.",
        ],
      },
    ],
  },
  {
    // The character sheet as a screen of its own (character.jsx, characterScreen.jsx).
    id: "2026-12-character-screen",
    kind: "major",
    date: "2026-12-12",
    channel: "beta",
    banners: [
      {
        theme: "dossier",
        title: "The Character Screen",
        subtitle: "His whole life, on one file",
        lead: "The Character sheet is now a full screen. Who he is, what he's worth, how he's doing and everything he owns, laid out so you can see it at a glance.",
        sections: [
          {
            heading: "At a glance",
            icon: "people",
            items: [
              "Across the top: his name, age, birthday, where he lives and his Fortune, with how much it moved this month.",
              "Overview shows every stat as a bar, with what's building it, such as the gym or his research.",
              "Then his worth, money in and out each year and how long it lasts, his studies and job, what he's wearing, his powers, his health and his latest money.",
            ],
          },
          {
            heading: "His things",
            icon: "star",
            items: [
              "Possessions are cards now, grouped by kind, with what each is worth and what it costs a year to keep.",
              "Totals for each kind and for everything, a Wearing now strip, a search box and sorting by value or name.",
              "You can set what something costs a year when you add or edit it, such as rent on a flat.",
            ],
          },
          {
            heading: "Tidier tabs",
            icon: "book",
            items: [
              "Overview, Wealth, Possessions, Body & Health, Education & Work, Powers & Identities, Schedule and Settings.",
              "Money is shown in his own currency, such as pounds.",
            ],
          },
        ],
        button: "Open the file",
      },
    ],
  },
  {
    // Studies and jobs on the character sheet, a job's wages paid each time skip (character.js studies, jobs, wagesFor).
    id: "2026-12-education-work",
    kind: "minor",
    date: "2026-12-12",
    channel: "beta",
    banners: [
      {
        title: "Education & Work",
        items: [
          "The Character sheet has a new Education & Work tab: the school, college, university or course he attends, and where he works.",
          "A job he's working now pays him. Its wages go into his Fortune every time skip and show on his money in and out.",
          "Your Advisor can enrol him, hire him, promote him or let him go, and the time skip brings exams, deadlines, bosses and classmates into his days.",
          "His Bank app counts his pay too.",
        ],
      },
    ],
  },
  {
    // His phone in Rostra's place in one-person games (phone.jsx): lock screen, Messages, Bank, Calendar, Contacts, News, Maps.
    id: "2026-12-phone",
    kind: "major",
    date: "2026-12-12",
    channel: "beta",
    banners: [
      {
        theme: "phone",
        title: "His Phone",
        subtitle: "Everything in his life, in his pocket",
        lead: "When you play one person, the Rostra button is now his phone. Take it out to see what's new since you last looked, then open an app: his messages, his money, his week, the people he knows and the news.",
        sections: [
          {
            heading: "Lock screen",
            icon: "phone",
            items: [
              "New texts, posts, money in and out, the latest news and what's on today wait on the lock screen.",
              "Tap one to go straight to it. Red badges show what you haven't read.",
            ],
          },
          {
            heading: "Messages",
            icon: "people",
            items: [
              "Every conversation in one list: your Advisor, JAX, family, friends, everyone you've met and your Rostra messages.",
              "Tap one to carry on talking, right where the game keeps it.",
            ],
          },
          {
            heading: "His apps",
            icon: "calendar",
            items: [
              "Bank: his balance, money in and out, and how long his money lasts at this rate.",
              "Calendar: his week from his Schedule. Contacts: everyone he knows, a tap from a message.",
              "News: the headlines of each time skip. Maps: his home and the places his week takes him.",
              "Rostra is one of his apps now, and Settings lets you pick a wallpaper.",
            ],
          },
        ],
        button: "Take it out",
      },
    ],
  },
  {
    // His date of birth on the Character sheet, his age worked out from the game date (character.js born).
    id: "2026-12-date-of-birth",
    kind: "minor",
    date: "2026-12-12",
    channel: "beta",
    banners: [
      {
        title: "He Grows Older",
        items: [
          "Your character now has a date of birth, on the Body tab of the Character sheet. Type a date or just an age.",
          "A start form can set it from the age you give, and the Advisor sets it the first time the story says how old he is.",
          "His age now follows the game's date, so years spent in time skips age him, and the story knows when his birthday comes round.",
        ],
      },
    ],
  },
  {
    // The start form can be rewritten in a game and in the scenario editor, with preset stats (startFormBuilder.jsx).
    id: "2026-12-start-form-editor",
    kind: "minor",
    date: "2026-12-12",
    channel: "beta",
    banners: [
      {
        title: "Make the Start Form Your Own",
        items: [
          "Press Edit the form above a scenario's start form to change any question before you play: its wording, options, hints and what each answer sets.",
          "Add your own questions, reorder them or remove the ones you don't want.",
          "Preset any of his stats before the game starts. A preset Fortune stands over the money answer.",
          "Your changes are for that game only. The scenario keeps its own form.",
          "Scenario makers can build the form in the Scenario Designer: World, then Start form.",
        ],
      },
    ],
  },
  {
    // Stamina stages that count only played scenes (household.js tiersBy "scenes").
    id: "2026-12-stages-by-scenes",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Stages Earned in Play",
        items: [
          "Stamina stages can now count only the scenes you play, so a standing arrangement's nights no longer rush him through them.",
          "Choose Played scenes under Edit stages on the Bedroom tab.",
          "Arranged nights still count everywhere else: nights, times, partners and her card.",
        ],
      },
    ],
  },
  {
    // A scene's percentage tracker kept it a scene for the next reply (bedroom.js SCENE_TRACKER).
    id: "2026-12-scene-tracker",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Scenes Stay Scenes",
        items: [
          "A sex scene whose beats end on an arousal tracker, such as Him 60% | Her 80%, now keeps its full rules for every beat.",
          "Before, from the second beat on, the Advisor lost how scenes are played and his body until the scene ended.",
          "Scenes that end their beats on a tally such as [Her: 2 | Him: 1] work as before.",
        ],
      },
    ],
  },
  {
    // Routines that pay off (schedule.js settleRoutines, buildsOf): a schedule entry's "builds", moved by the game.
    id: "2026-12-routines",
    kind: "major",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        theme: "routines",
        title: "Routines That Pay Off",
        subtitle: "Keep it up, and the game keeps count",
        lead: "What you do regularly now changes you. Put the gym, a course or your job on your Schedule with what a month of it builds, and every time skip moves those stats by itself, as far as you kept it.",
        sections: [
          {
            heading: "Routines",
            icon: "calendar",
            items: [
              "The Schedule has a new Routines section for what you do to get better: training, study, practice.",
              "Say what a month of it builds, such as Fitness +2 and Stress -1, and the time skip does the rest.",
              "A day away is a day missed: the game counts only the days you actually kept it.",
            ],
          },
          {
            heading: "Watch it build",
            icon: "dumbbell",
            items: [
              "What your routines are building shows how close each stat is to its next point.",
              "After each time skip you see how many sessions you kept and what moved.",
            ],
          },
          {
            heading: "Work counts too",
            icon: "gear",
            items: [
              "A job or any work on the Schedule can build too: Business from a good job, Stress from a hard one.",
              "Your Advisor adds routines when you settle into one, and never counts the same practice twice.",
            ],
          },
        ],
        button: "To the Schedule",
      },
    ],
  },
  {
    // A country's or a group's game drops the scenario's person record (newGameWorld.js withoutPersonRecord).
    id: "2026-12-country-not-person",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Countries Keep Their Own Money",
        items: [
          "In a scenario that offers Play as a person beside a country or a group, a game started as a country or a group no longer picks up the person's stats.",
          "Its Fortune, research money and skills are its own again, read from its own sheet.",
          "Games started as a person are unchanged.",
        ],
      },
    ],
  },
  {
    // The Bedroom upgrade: stages counted (household.js stageOf), the summary, his body (bedroom.js body), her card's
    // record and limits (togetherWith, profile limits), the Advisor's lovers line held to the latest.
    id: "2026-12-bedroom-upgrade",
    kind: "major",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        theme: "candlelight",
        title: "The Bedroom, Grown Up",
        subtitle: "The game keeps count, so the story doesn't have to",
        lead: "The Bedroom tab now shows where things stand at a glance, works out his stamina stage by itself, and every woman's card remembers your nights together and what she will and won't do.",
        sections: [
          {
            heading: "His stage, counted",
            icon: "flame",
            items: [
              "Set your stamina stages on the Bedroom tab, such as Virgin Phase, Awakening, Mastery and Apex, and the night each one begins.",
              "The game counts his nights from the log, shows his stage on a bar, and tells the AI directly, so it never loses count.",
              "Stages can count nights, with a group night counted once, or every time in every night.",
            ],
          },
          {
            heading: "The Bedroom at a glance",
            icon: "heart",
            items: [
              "A summary at the top: nights, partners, his stage and what you do most.",
              "His body has its own section. It is sent only once a scene starts, and to the women's own chats, never to everyone he meets.",
            ],
          },
          {
            heading: "Her card",
            icon: "people",
            items: [
              "Each woman's card shows your nights together, your first and last night, your regular arrangement and what you've done, all counted from the log.",
              "Her profile now has What she won't do beside What she likes. Both are kept to in every scene with her and in her own chat.",
            ],
          },
          {
            heading: "However many lovers",
            icon: "moon",
            items: [
              "With dozens of lovers, your Advisor is told the thirty you've been with most recently and how many more there are, so replies stay quick.",
              "Partners still counts every woman you have ever been with.",
            ],
          },
        ],
        button: "To the Bedroom",
      },
    ],
  },
  {
    // A person's breakthroughs as his own (science.js breakthroughLead); his research on his ledger (character.js noteResearchPaid); fields raise his own stats (science.js ownStatValue).
    id: "2026-12-person-breakthroughs",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Your Own Breakthroughs",
        items: [
          "When you play as one person, finishing an advance on the Science screen is now told as something you did yourself, under your own name.",
          "It used to say your scientists completed it, as if you were a country.",
          "Countries' breakthroughs are told as before.",
          "What your research costs is now listed under Money in and out on the Character sheet, after each time skip. It was always paid from your Fortune, but the sheet never showed where the money went.",
          "A Science field can now be linked to one of your own stats, such as Fitness for Body. Each advance you finish raises it, and the higher it is, the faster that field's research goes.",
        ],
      },
    ],
  },
  {
    // The Character panel reads a person's Fortune from his own record (character.js fortuneOf).
    id: "2026-12-person-fortune-shown",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Your Fortune on the Character Sheet",
        items: [
          "When you play as one person, the Character sheet's Wealth tab now shows your Fortune and your worth in all. It used to show a dash and say the game had no Fortune stat, even when your own stats had one.",
          "Nothing was lost: purchases, income and upkeep were already paid from your Fortune. Only the sheet failed to show it.",
          "The button to check a reply for missed records follows the same Fortune.",
        ],
      },
    ],
  },
  {
    // Government changes since the last skip told to it (government.js governmentChangesSinceSkip); history labels.
    id: "2026-12-government-takes-effect",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Government Changes Take Effect",
        items: [
          "Changes you make on the Government tab now take effect in the next time skip: a new head, new powers, a suspension or a new institution makes the news, and moves the stats it touches, whichever stats your scenario uses.",
          "Changes made through your Advisor count the same way.",
          "The Changes list now names every record (Inner Circle, Government, Schedule, your own stats), with no more stray commas after the round.",
          "Long entries in the Changes list now end at a whole word with \"\u2026\", not halfway through one.",
          "In scenarios that keep International Reputation as a stat of their own, it now moves when the world's opinion of you changes in a time skip. It used to stay where the scenario started it.",
        ],
      },
    ],
  },
  {
    // Start form record lines, PROFILE cards kept, quick commands (world.quickCommands), secret identities.
    id: "2026-12-panels-do-more",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Your Panels Do More",
        items: [
          "A scenario's start form can now set up your money and home itself the moment you send it, so your first day never starts without them.",
          "Profile cards your Advisor writes are kept on that person's profile in your Household: their age, looks, relationship and job stay the same every time.",
          "Scenarios can add buttons for their commands: on each person in your Household and Inner Circle, and above the Advisor's message box. A button fills in the message for you to send.",
          "New on the Character sheet: Secret Identities. The names you go by, their cover stories, who knows it's you and how exposed each one is. Only you and your Advisor see them.",
          "Orders you give your Inner Circle now come first in every time skip: a task gets an attempt, and if a skip passes with no result, the next one must carry it out or have it fail. Finished orders clear from the card.",
          "What your agents and government institutions achieve in a time skip now moves your stats, including a scenario's own stats like intelligence, security or reputation. Routine watching moves nothing, and failures cost as much as successes gain.",
        ],
      },
    ],
  },
  {
    // Her own night reports filed, counted stats refused from [STATS], and the automatic records check
    // (personalScreens autoRecordCheck).
    id: "2026-12-records-catch-up",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Fewer Missed Records",
        items: [
          "Nights you spend with a woman in her own chat are now written up and filed in your records, just like the ones your Advisor writes.",
          "Her night report is kept out of her message, so you only read what she says.",
          "Counts the game keeps for you, like Partners, Wives and Children, can no longer be changed by a stray line in a reply.",
          "New in Personal screens: Check replies for missed records. When your Advisor tells of a night, a purchase or a new person but forgets to file it, the game catches it and files it for you.",
          "You can turn that check off in the scenario's features. It costs one extra AI request for each reply it checks.",
          "When you play as a person, Rostra no longer treats you as a country: no made-up parliament, ministry or press of yours, and posts from your home country's people instead.",
        ],
      },
    ],
  },
  {
    // Partners counted by the game from the night reports (household partnersStat).
    id: "2026-12-partners-counted",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Partners Counted for You",
        items: [
          "A scenario can now keep a Partners count that the game works out from your night reports, so it never drifts.",
          "Every woman in your Household log and your lovers counts once, however many nights you spend with her.",
          "Night reports written after a scene now fill in the log, the lovers, the chronicle and this count in one go.",
          "Things you own can now have running costs (rent, bills, fuel, staff): they're paid from your Fortune as time passes, and stop when your money runs out.",
          "A woman in your Household who also joins your inner circle keeps her own record when you message her.",
          "When you play as a person, your studies on the Science tab are paid from your own money, and what you learn can raise or lower your own stats.",
        ],
      },
    ],
  },
  {
    // "Play as a person": the new-game picker's person tab (groups.js kind "person"), and the scenario's
    // "Who the player can be" feature choosing the tabs.
    id: "2026-12-play-as-person",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Play as a Person",
        items: [
          "Some scenarios now let you play one person instead of a country or a group, from a new Play as a person tab when you start a game.",
          "Give your name, a few lines about who you are and the country you live in. You own no land and lead no state, and the story is told at the scale of your life.",
          "Governments, companies and people deal with you as a private person, not as a power, and seldom write to you between turns.",
          "Your card shows who you are, your own stats and the national stats of the country you live in. When the story moves you abroad, your home moves with you.",
          "Your projects are paid from your own Fortune instead of a country's budget, and what they cost comes out of it after each time skip.",
          "Scenario makers choose which of Pick a country, Play as a group and Play as a person their scenario offers, under Who the player can be in its features.",
        ],
      },
    ],
  },
  {
    // A scenario's opening questions as one form in the Advisor's panel.
    id: "2026-12-start-form",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Starting Forms",
        items: [
          "New games no longer get stuck retrying their opening history, again and again, over one kind of agreement the game didn't recognise.",
          "The Advisor's first reply in a new game now saves its records (your money, home and family) even while the game is still writing its opening history.",
          "New games from some custom scenarios no longer refuse to save the Advisor chat (\"Your latest messages were not saved\") from the first message.",
          "Scenarios can now open with a short form above the Advisor's chat, instead of asking their starting questions one message at a time.",
          "Fill in the answers, like a date of birth, a home city or the scenario's starting choices, and press Send to the Advisor to begin.",
          "The form checks your answers first, such as a date that must be early enough, and goes away once it's sent. Press Later to fold it away for now.",
        ],
      },
    ],
  },
  {
    // The review's fixes to the character sheet, inner circle, schedule and science readers.
    id: "2026-12-review-character-circle",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Character, Circle and Schedule Fixes",
        items: [
          "Selling something on your character sheet now removes it and adds the price to your Fortune, instead of buying another.",
          "Incomes and prices like \"2.5m a year\", \"$40,000/yr\" or \"about 12,5 million\" are now read, and an unreadable amount keeps the old one with a note.",
          "Record lines with bullets, numbers or bold, and short names like \"Rolex\" for \"Rolex Daytona\" or \"General Storm\" for Storm, now update the right thing.",
          "Injuries can be healed, science projects paused, resumed or cancelled, and agents marked as spies, moles or sleepers are kept secret.",
          "Trips away now read dates in words and ranges like \"March 3 to 5\", and a clash is only flagged when an entry names him.",
          "Renaming someone in your inner circle to a name another card already has is refused.",
        ],
      },
    ],
  },
  {
    // The review's fixes to the Advisor and private chats (main.jsx, householdFiling.js, contacts.js, promptContext.js).
    id: "2026-12-review-privacy",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Private Chats Kept Private",
        items: [
          "The Advisor can no longer read your private channels, like your records keeper's chat and your cults' chats, word for word.",
          "Opening a cult's channel no longer writes into the world's public knowledge that it's a secret cult or who leads it.",
          "Talking to an institution, someone in your inner circle or a cult no longer adds them to your Talking To list or gives them a woman's record and the Bedroom rules.",
          "Messaging a woman under a longer form of her name now updates the record she already has instead of starting a second one.",
          "If you switch game or a time skip is running while the Advisor is still writing, its record lines aren't saved into the wrong place. They stay visible in the reply instead.",
          "\"Check this message for records\" now shows in more games, and says \"Saved.\" once it has saved.",
        ],
      },
    ],
  },
  {
    // The review's fixes to reading night reports and household lines (household.js).
    id: "2026-12-review-household-reports",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Household Reports Read Right",
        items: [
          "A woman named by her first name or surname is now matched to her record instead of becoming a second person, and accents no longer split a name in two.",
          "\"Cheating: No, she's single\" no longer records her as cheating, and \"Pregnant: unknown\" no longer files a pregnancy.",
          "Lines like \"Time:\" or \"Mood:\" in a report are no longer read as women, and \"Date:\" and \"Where:\" lines now set the night's date and place.",
          "A report date written without a year is no longer placed a year in the future.",
          "The same night written twice is counted once, and words like \"position\" or \"mood\" no longer become columns in your log.",
          "The Bedroom rules now stay away from anyone whose record says she's under 18, girlfriends included.",
        ],
      },
    ],
  },
  {
    // The review's fixes to the Household panels (household.jsx, bedroom.js, cults).
    id: "2026-12-review-household-panels",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Household Panels Fixed",
        items: [
          "An arrangement now keeps how often it happens as you wrote it, like \"monthly\", \"fortnightly\" or \"Mon-Fri\", with the new \"As written\" choice.",
          "Numbers in the log are saved when you leave the field or press Enter, and clearing a field no longer deletes the row.",
          "Renaming a woman now renames her on every record, and renaming a Bedroom card to another card's name is refused.",
          "Children with the same name but different mothers are kept apart.",
          "Anniversaries that fall on the 29th to the 31st now arrive, and the Advisor's instructions build much faster for a large household.",
          "Group chats with several women now send the Bedroom rules once for the table instead of once for each woman, so the request stays shorter.",
        ],
      },
    ],
  },
  {
    // The review's fixes to government, laws, Undo and agreements.
    id: "2026-12-review-government-laws",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Government, Laws and Undo",
        items: [
          "Institutions are now recognised by their short names in record lines too, like \"Treasury\" for \"The Treasury\", and never from another country's news.",
          "An institution's news entry is now the sentence that names it, not the whole headline.",
          "A law the story passes again no longer rewrites your own text, law titles match without \"The\" or brackets, and laws still in force are never dropped when the list is full.",
          "Undo now removes only that change's effect on your money and stats, and keeps any changes made since.",
          "Agreements written inside an event keep their name, and a new game from a scenario no longer carries over abolished institutions or used powers from the old game.",
        ],
      },
    ],
  },
  {
    // The review's fixes to the time skip's records (gameplay.js, jumpSegments.js, gameToday.js).
    id: "2026-12-review-time-skips",
    kind: "minor",
    date: "2026-12-11",
    channel: "beta",
    banners: [
      {
        title: "Time Skip Records Fixed",
        items: [
          "Retrying failed events no longer saves purchases and deeds a second time.",
          "Your people and institutions are only marked as quiet when the time skip actually wrote its notes on them.",
          "Records are checked only against the events that reached your timeline.",
          "Long time skips written in parts use each part's own dates, and games set before year 1 settle their records correctly.",
          "The household letter only goes to a records keeper your scenario actually has.",
          "The game's date now reads correctly for years before year 1, impossible dates are refused, and ages are counted to the end of the period.",
        ],
      },
    ],
  },
  {
    // The circle heard by surname and by its institutions; secret agents' lines asked for plainly (circle.js).
    id: "2026-12-circle-heard",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Your People Heard From in the News",
        items: [
          "Someone in your inner circle now counts as at work when the news uses only their surname, like \"Musk's energy directorate\" for Elon Musk, in news about you.",
          "They also count when the news names an institution of your government they lead or sit in, like the Treasury for Warren Buffett.",
          "Time skips are now told plainly that every secret agent at work needs a written note of what they did, because it's the only way the game can tell their work was theirs.",
          "Time skips are now told that their record lines cover your inner circle, your government and your days away, not only your belongings.",
        ],
      },
    ],
  },
  {
    // A review of how the systems meet the Advisor (2026-12-10).
    id: "2026-12-advisor-review-fixes",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Advisor Review Fixes",
        items: [
          "Asking about a woman by her first name now brings up her whole record even in lower case, like \"what about sarah?\", for names of five letters or more. Shorter ones like \"Mia\" still need their capital, because they're everyday words too.",
          "\"Check this message for records\" now also shows in games that only keep girlfriends, profiles, cults, an inner circle, a government or a schedule.",
          "The records check now knows the Government's record format too, so it can save changes to your institutions.",
          "A reply that only updated when you last spoke to someone no longer adds a bare \"Records changed\" entry to your Changes.",
          "\"New in this message\" no longer offers the word that opens a sentence as part of a name, like \"Send Nadia\" or \"Have Velvet\", and leaves titles like \"Lady\" off.",
          "Adding someone from \"New in this message\" now fills in her \"Where they met\" with the sentence she came up in. The Advisor and the records check are also told to fill in where and how you met for anyone new.",
        ],
      },
    ],
  },
  {
    // The keeper's letter carries the household's news (household.js householdNews); [FOR THE RECORDS].
    id: "2026-12-household-news",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Velvet Brings the Household News",
        items: [
          "After each time skip, your records keeper (Velvet in The Republic Imperial) now also tells you the household's news: someone on your Talking To list you haven't heard from in three weeks, a Bride's or girlfriend's first month and every year with you, and a family getting close to guessing about a secret child.",
          "That comes on top of births and anything due soon, which she already told you about.",
          "The Advisor's records checklist now also tells it to answer about any woman, child or night from your Household pages, never from memory, and that the pages win where they and the chat disagree.",
          "Night and meeting reports can now be headed [FOR THE RECORDS] as well as [FOR VELVET], and both are saved the same way.",
        ],
      },
    ],
  },
  {
    // The game's date said where ages are counted (runtime/gameToday.js).
    id: "2026-12-ages-game-year",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Ages Counted From the Game's Year",
        items: [
          "The AI kept counting ages from the real-world year instead of the game's, so characters came out years too old or too young.",
          "The Advisor, every character's chat and every time skip are now told the game's date near the end of their instructions, with a worked example in that year, like \"born in 1998 is 17 or 18 now\" in a 2016 game.",
          "They're also told to work an age out from the year of birth before writing it, whenever it matters.",
        ],
      },
    ],
  },
  {
    // The Advisor's filing: a checklist read last, a check to tick, new names (household.js FILING_CHECKLIST, newPeopleIn).
    id: "2026-12-advisor-filing",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "An Advisor That Files More for You",
        items: [
          "The Advisor now reads a short records checklist last, after everything else, so it remembers to save who you met, dated, gifted or slept with without being asked.",
          "Under each Advisor reply, \"Check this message for records\" finds anything the reply didn't save and lists it with tickboxes. Tick what's right and save it.",
          "After a reply that did save something, \"Check for anything missed\" does the same for what it left out.",
          "Under the latest reply, anyone it mentions who isn't on your Household pages yet shows up as \"New in this message\". One click adds her to your Talking To list.",
        ],
      },
    ],
  },
  {
    // Whoever a turn names gets her full record in the Advisor's household block (household.js peopleNamedIn).
    id: "2026-12-advisor-full-records",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "The Advisor Reads Her Whole Record",
        items: [
          "When your message or the Advisor's last reply names someone on your Household pages, the Advisor now gets her whole record, as her profile shows it.",
          "That covers her roster card (age, job, looks, since), her Talking To card, her profile, every note, her nights, and her latest chronicle entries.",
          "Before, it saw one short line for each person, with her profile and last chronicle entry cut short.",
          "Her profile page now also shows where you met, since when you've been talking, and when you last spoke.",
        ],
      },
    ],
  },
  {
    // The Talking-to list kept current (household.js "spoke", the Advisor's records line).
    id: "2026-12-talking-to-kept",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Talking To Kept Up for You",
        items: [
          "The Advisor now keeps your Talking To list up to date without being asked: when you meet, call, message, date or sleep with someone on it, it updates when you last spoke, where things stand and her notes.",
          "Every woman named in a night or meeting report on your Talking To list has her \"Last spoke\" date moved to that day automatically.",
          "Messaging a woman in her own chat already dated it, and still does.",
        ],
      },
    ],
  },
  {
    // A group night: one chronicle entry, nights with who else was there (household.js readReports, groupNights).
    id: "2026-12-group-nights",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Group Nights in the Chronicle",
        items: [
          "A night with several women now gets one chronicle entry, telling each woman's part of it, instead of one entry for each woman.",
          "Each woman still gets her own night and counts in the log, and the log now remembers who else was there.",
          "The Lovers & Log tab has a new Group nights list showing who shared each night, and a woman's profile shows who her group nights were with.",
          "Your Advisor can report a group night in one note naming all the women, with each woman's pregnancy given by name.",
        ],
      },
    ],
  },
  {
    // A six-field agreement line with an event number is read as the record without terms (nativeDiplomaticDirector.js).
    id: "2026-12-agreement-titles",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Agreements Called \"1\"",
        items: [
          "Agreements made in a time skip no longer show the number \"1\" as their name when the AI leaves out their terms.",
          "Agreements already saved with a number for a name get their real name back when you load the game.",
          "Their dates, parties and terms are unchanged.",
        ],
      },
    ],
  },
  {
    // An answer cut at the output limit is asked for again shorter (gameplay.js cutShort).
    id: "2026-12-cut-answers-shorter",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Time Skips Cut Off Mid-Answer",
        items: [
          "When the AI's answer to a time skip is cut off at its output limit, the game now asks it again for a shorter answer, instead of sending the cut answer back to be fixed, where it was cut off again in the same place.",
          "That second request no longer carries the cut answer, so it costs fewer tokens.",
          "The log now says when a second request was made because the first answer was cut off.",
        ],
      },
    ],
  },
  {
    // An institution may act only on the player's order (government.js `alone`).
    id: "2026-12-government-acts-alone",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Institutions That Wait for Your Order",
        items: [
          "Each institution on the Government screen now has an \"Acts on its own\" setting. Untick it for one that should act only when you order it, like a law office.",
          "An institution that acts only on your order is no longer given something to do every time skip, and is never marked as quiet.",
          "When the news does show it at work, that still goes into its history.",
          "An institution now also counts as at work when the news names its leader doing the work, like \"Musk's energy directorate\" for the energy ministry.",
        ],
      },
    ],
  },
  {
    // Game 22's review: short names, news deeds, the Advisor's two kinds of institution, the Changes tab's notes.
    id: "2026-12-government-save-fixes",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Government Fixes From Your Save",
        items: [
          "Your institutions are now recognised in your news by their short names too, like \"the Cabinet\", so they are no longer marked as quiet in a week they were busy.",
          "When the news shows one of your institutions at work, that event now goes into its history on the Government screen.",
          "The Advisor now tells your own government's bodies apart from the international institutions between powers, and sets them up for you when you ask.",
          "The Changes tab no longer lists the game's internal growth figures, and shows big numbers with commas.",
          "A change to someone in your inner circle now says what changed, like where they are, instead of just \"updated\".",
          "An institution whose name has a note in brackets, like \"The Shield (Republic Intelligence)\", is now recognised in your news without the brackets.",
        ],
      },
    ],
  },
  {
    // The government's news titled by its biggest story and spared from the filler gate (government.js isGovernmentNews).
    id: "2026-12-republic-news-kept",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Your State's News, Kept",
        items: [
          "Your state's weekly news is now titled by its biggest story, like \"Senate Passes the Grain Act\", so you can tell at a glance whether the week mattered.",
          "The most important thing your institutions did comes first in it, one sentence each.",
          "That news is never hidden from the timeline as routine filler, even on a slow week, so nothing your institutions did goes missing.",
        ],
      },
    ],
  },
  {
    // Institutions' work in one news event a skip (government.js skipGovernmentBlock).
    id: "2026-12-republic-news",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "One News Event for Your State",
        items: [
          "Everything your government's institutions do in a time skip now goes into one news event for your state, like \"New Republica This Week\", instead of an event each.",
          "Each institution still gets its sentence or two in that event, by name, so the game still knows which ones did something.",
          "Only something that shakes the world, like a ruling that topples a minister, gets an event of its own. The rest leaves room for the world's events.",
        ],
      },
    ],
  },
  {
    // The Government screen (runtime/government.js, GameUI/government.jsx).
    id: "2026-12-government",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Government",
        items: [
          "A new Government button in the bottom bar keeps your state's institutions, one card each: a charter, courts, a civil register, a treasury, a foreign office, a legislature, or anything else you set up.",
          "Each card says who leads it, who sits in it, what it may decide alone, what waits for your word, and how it works.",
          "Set one up as active and it exists at once, or as planned and the next time skip founds it with an event of its own.",
          "Every active institution acts on its own in each time skip, within its powers. If a skip leaves one silent, its card says so and the next skip is told to answer it first.",
          "The Advisor sees them all and keeps them up to date, and each can have its own chat: Open its channel.",
        ],
      },
    ],
  },
  {
    // Player-facing wording in "you" rather than "he" (GameUI personal screens, household.jsx toYou).
    id: "2026-12-your-wording",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Written to You",
        items: [
          "The Character sheet, Schedule, Cults and Bedroom now talk to you as \"you\" and \"your\" instead of \"he\" and \"his\": your stake, your Fortune, your days, your cults.",
          "A woman's profile reads the same way: nights with you, your number, your black card, gifts from you.",
          "The history of changes and the update notes about your character use the same wording.",
        ],
      },
    ],
  },
  {
    // Girlfriends on the Roster (household.js normalizeGirlfriend).
    id: "2026-12-girlfriends",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Girlfriends",
        items: [
          "The Roster now has Girlfriends beside the Brides: the women you're with but not married to, each with age, job, looks, since when and notes.",
          "The Advisor adds and updates girlfriends as the story goes, and her own chat knows she's your girlfriend.",
          "A girlfriend who becomes your Bride moves from Girlfriends to Brides on her own.",
        ],
      },
    ],
  },
  {
    // Cults (household.js normalizeCult, GameUI/cults.jsx): the one order became any number of cults.
    id: "2026-12-cults",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Cults",
        items: [
          "The Household's Order tab is now Cults: found as many as you like, each with its own name, leader, ranks, members, rules and duties.",
          "Mark a cult Hidden and it never reaches an event, the press, a time skip or anyone outside it. A cult the world knows about is told to time skips, without its duties.",
          "Each cult can have its own chat: Open its channel, and it is shown its members, rules and duties. Its head announces promotions there and the game files them.",
          "The Advisor sees every cult and keeps them up to date: it can found one, add or promote members, or disband one. Members' own chats know the cults they belong to.",
          "Your existing order carries over as your first cult, members and ranks included.",
        ],
      },
    ],
  },
  {
    // The Bedroom sent in full only during a scene (bedroom.js sceneUnderWay).
    id: "2026-12-bedroom-in-scenes",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "A Lighter Advisor",
        items: [
          "Outside a sex scene, the Advisor is now sent the Bedroom without how scenes are played and without the voices heard only in sex. That makes everyday messages lighter.",
          "Everything comes back the moment a scene starts: SEX >, AUTO >, REPORT, or any reply that ends on a tally line.",
          "A power on the Character sheet can now have a much longer description (up to 1,500 characters) before it is cut off.",
        ],
      },
    ],
  },
  {
    // The Bedroom's voices roll call (bedroom.js voicesRollCall), at the top of the Bedroom and last in the Advisor's prompt.
    id: "2026-12-voices-roll-call",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Every Voice Gets Its Say",
        items: [
          "A voice you add on the Bedroom tab now speaks when its card says, even when your scenario's rules say another voice is the only regular one. The cards are the full list.",
          "The Advisor is reminded at the end of every message which voices speak in every reply, which also speak when a woman is in the scene, and which also speak in sex.",
        ],
      },
    ],
  },
  {
    // One keeper for the whole household (household.js keeperRole "both", [NIGHT LOG]); the Bedroom's audiences.
    id: "2026-12-one-keeper",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "One Keeper for the Household",
        items: [
          "A scenario can now give one keeper the whole household: her records, the lovers and the bedroom log. Nights are filed and counted the same way.",
          "The Bedroom's rules now also reach that keeper and the Order's channel. A woman's own chat gets the rules and the practices, while the scenes and voices stay with the Advisor, who plays them.",
          "The Bedroom's fields hold more text, so a scenario's full rules for sex fit in them.",
        ],
      },
    ],
  },
  {
    // The Household's Bedroom tab (runtime/bedroom.js, GameUI/bedroom.jsx).
    id: "2026-12-bedroom-tab",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "The Bedroom",
        items: [
          "The Household panel has a new Bedroom tab for your own rules for sex: how it works in this world and how a scene is played out, in your own words.",
          "Voices: a card for each voice that talks with you besides the people in the scene, saying who hears it, when it speaks and how it sounds. Voices heard in every reply can be heard in your other chats too.",
          "Practices: what is done, positions among them, by the names you give them. The log's keeper counts your nights by those names.",
          "The Advisor, the women's own chats and the log's keeper all follow the Bedroom. It only ever applies to adults, and a scenario can ship it filled in.",
        ],
      },
    ],
  },
  {
    // Fixes from a review (scenarioRecords.js schedule, character.js incomeSet, circle.js unknown names, science.js).
    id: "2026-12-review-fixes",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Fixes",
        items: [
          "A scenario can now ship the player's schedule. A new game starts with its home, places, appearances, work and days away, but not another game's diary.",
          "A business given an income of nothing is no longer asked about again at every time skip.",
          "When the Advisor names one of your people slightly differently from their card, it no longer makes a second card for them. It notes the mismatch instead.",
          "A refused research order now says only you can grant that technology, in any scenario.",
        ],
      },
    ],
  },
  {
    // The Personal screens feature (server/gameFeatures.js): Household, Character and Inner Circle in every game.
    id: "2026-12-personal-screens",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Your personal screens in every scenario",
        items: [
          "Household, Character and Inner Circle now show in every game, not only in scenarios that come with them filled in.",
          "The Advisor knows about them from the start, so they fill themselves in as you play: lovers, possessions, powers, advisors, friends and secret agents.",
          "Time skips carry them on as they do in scenarios that ship them.",
          "Don't want them? Switch Personal screens off in the game's Features in the library, and each screen then shows only once it has something in it.",
        ],
      },
    ],
  },
  {
    // People at work in the inner circle owe an outcome each time skip (runtime/circle.js peopleAtWork, settleCircleWork).
    id: "2026-12-circle-at-work",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Your People Get Results",
        items: [
          "People in your inner circle and secret agents who have an assignment or standing orders now have to show results in each time skip. Every one gets an outcome or a step forward, the same way your orders do.",
          "A secret agent's work still shows only as its result, never naming them or you. The game records which agent did it.",
          "If a time skip leaves one of them without a word, their card says so and the next skip is told to deal with them first. The Changes list notes it too.",
          "When you send someone on an assignment through the Advisor, it now tells you the work is under way rather than how it turned out. The outcome comes in the next time skip.",
        ],
      },
    ],
  },
  {
    // The bedroom log's edits told in the history of changes (runtime/recordChanges.js).
    id: "2026-12-log-changes-told",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Clearer history of changes",
        items: [
          "Edits to the bedroom log now say what changed in the history of changes, instead of a bare \"Records changed\".",
          "You'll see which woman's log entry was updated, how many dated nights were added or removed, and when the log's columns changed.",
          "Undo works the same as before.",
        ],
      },
    ],
  },
  {
    // Secret agents on the inner circle's screen (runtime/circle.js, GameUI/circle.jsx).
    id: "2026-12-secret-agents",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Secret agents",
        items: [
          "The Inner Circle screen has a third column, Secret Agents: anyone or anything that works for you under a secret deal nobody else knows of.",
          "Each agent's card holds the deal: what they do for you and what you give them.",
          "Time skips carry their work out, but it shows only as results in the world and is never traced back to you, unless an agent is exposed.",
          "The Advisor adds an agent whenever the story has you strike a secret deal, or use AGENT > name, what they are, the deal.",
        ],
      },
    ],
  },
  {
    // Polls a skip left open are answered in a request of their own after it (AI/gameplay.js answerPollsAfterSkip).
    id: "2026-12-polls-always-answered",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Rostra polls always get answered",
        items: [
          "A Rostra poll the time skip forgot to answer is now answered right after it, in a quick request of its own.",
          "You get the share each choice won, how many people voted and what the public said, as before.",
          "Only polls you posted before the skip are answered; a new one waits for the next skip.",
        ],
      },
    ],
  },
  {
    // A Species field on the inner circle's cards (runtime/circle.js, GameUI/circle.jsx).
    id: "2026-12-circle-species",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Species on Inner Circle cards",
        items: [
          "Inner Circle cards now have a Species field, for anyone who isn't human.",
          "The Advisor and time skips read it, keep each person true to it, and fill it in when someone new joins.",
          "You can set it on any card with Edit, or include it when you use RECRUIT in the Advisor chat.",
        ],
      },
    ],
  },
  {
    // The inner circle and friends (runtime/circle.js, GameUI/circle.jsx): cards the Advisor and time skips keep.
    id: "2026-12-inner-circle",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Inner Circle screen",
        items: [
          "A new Inner Circle button in the bottom bar keeps the people around you in two columns: your inner circle (advisors, commanders, agents) and your friends.",
          "Each person has a card with their title, role, powers, where they are, standing orders, status, loyalty and the deeds they have done. You can add, edit or remove anyone.",
          "The Advisor sees the cards and keeps them up to date as you play, and time skips carry each person on with their orders and record what they do.",
          "Talk to opens a direct chat with anyone on the cards, and they answer knowing their own card.",
          "The Advisor adds people by itself as the story brings them in: anyone you appoint, recruit or summon, and anyone you become friends with. Time skips add the new recruits their events name.",
          "Quick commands in the Advisor chat: RECRUIT, FRIEND, ASSIGN, ORDERS, CONDITION, DISMISS, BRIEF and CIRCLE, each followed by > and a name (CIRCLE on its own lists everyone).",
        ],
      },
    ],
  },
  {
    id: "2026-12-cities-move-population",
    kind: "minor",
    date: "2026-12-10",
    channel: "beta",
    banners: [
      {
        title: "Cities move your population",
        items: [
          "When a time skip changes a city's population, the country's own population now changes by the same number.",
          "People killed in a war or a disaster come off the country's total, and new arrivals and births are added.",
          "Refugees who flee abroad leave one country and join the other; people moving inside a country change only their cities.",
        ],
      },
    ],
  },
  {
    id: "2026-12-granted-only-tiers",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Technologies only you can grant",
        items: [
          "The research settings can now mark the highest tiers as yours to grant: from the tier you choose up, nothing is ever researched.",
          "Those technologies show as Only by your grant on the tree, automatic research never starts them, and the Advisor will not either.",
          "Tell the Advisor you grant one and it becomes real at once.",
        ],
      },
    ],
  },
  {
    id: "2026-12-tech-effects-apply",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Discoveries raise every stat they should",
        items: [
          "A discovery now raises all the stats its technology names, such as industrial capacity, space reach or public health.",
          "Before, some of them were skipped when the technology was set up in a certain way, and only its field rose.",
        ],
      },
    ],
  },
  {
    id: "2026-12-reasoning-off-means-off",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Reasoning off now turns it off",
        items: [
          "With Model reasoning off, the game now tells DeepSeek, OpenRouter and Ollama Cloud models not to think, instead of saying nothing.",
          "Models that think unless told otherwise no longer spend a minute or more thinking before a time skip starts writing.",
          "A model that has to think is asked again as normal, and is not asked to stop again.",
        ],
      },
    ],
  },
  {
    id: "2026-12-satellite-launches-shown",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Every launch to space is shown",
        items: [
          "When a time skip puts a satellite, station or base into space, the rocket is now always shown lifting off from where it went up, then reaching orbit.",
          "Before, a launch was only shown when the story happened to mention the rocket itself.",
        ],
      },
    ],
  },
  {
    id: "2026-12-business-income",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Your businesses start earning",
        items: [
          "A business you buy or start with no income set is now given a realistic yearly income at the next time skip, from what it does, what it is worth and how it is doing.",
          "From then on its income rises and falls with the story, and every time skip pays it into your Fortune.",
          "The Advisor can also set or change a business's income when you tell it to.",
        ],
      },
    ],
  },
  {
    // The player's daily schedule (runtime/schedule.js, GameUI/schedule.jsx).
    id: "2026-12-daily-schedule",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "A Daily Schedule",
        items: [
          "The Character sheet has a new Schedule tab: your home, the places you spend set days at, your public appearances and your work, with the coming week laid out day by day. Your regular nights from the Household show in it too.",
          "The game runs the schedule, not the AI. The Advisor is told your week and can change it, people you talk to know where you are today and tomorrow (never your nights), and each time skip is told where you will be.",
          "A day away (a trip, a summit) replaces that day's plan, your nights included. The Advisor and time skips add these when your orders take you elsewhere, and you can add them yourself.",
          "Each time skip records every day it covers in the tab's diary. If an event puts you somewhere other than your schedule, the day is marked and the next skip is told.",
          "Changes to the schedule appear in the history of changes, each with its Undo.",
        ],
      },
    ],
  },
  {
    // Net worth on the Wealth tab, and wear/unwear lines (character.js netWorthOf, readCharacterLines).
    id: "2026-12-worth-and-wearing",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Worth in All, and What You Wear",
        items: [
          "The Wealth tab now shows what your character is worth in all: Fortune, your share of each business you still own, and the value of everything in Possessions, each shown separately.",
          "An item's value now counts once for each one you have: ten cards worth 100 each count as 1,000. The field is labelled \"Value (each)\".",
          "When the Advisor dresses your character in something you own, it is marked as worn, and taken off when you take it off. The people you meet see what you are actually wearing. Time skips can do the same with anything that isn't secret.",
          "The Advisor is told to dress you only in what you own. Dressing you in, or giving away, something not in Possessions is noted instead of saved.",
        ],
      },
    ],
  },
  {
    // Gifts on her record, and powers that keep their use and limits (household.js withGifts, character.js powerReadiness).
    id: "2026-12-gifts-and-powers",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Gifts and Powers Remember",
        items: [
          "Gifts now show on her record. When your character gives a woman in your Household something, it goes on her profile under \"Gifts from you\", with a chronicle line for the day. Her own chat knows what you gave her, and the Advisor sees it too.",
          "Powers keep a record of use: the last day used and the latest uses, with what was done, in the Powers tab.",
          "Write a frequency in a power's limits (\"once a day\", \"3 times a week\", \"every 3 days\") and the game counts it. A power used up shows when it is ready again, and the Advisor is told it cannot be used before then.",
          "When the world learns of a secret power, the Advisor can mark it revealed, with the date. A time skip can also record your character using a power everyone knows about.",
          "Giving a woman your black card as an item also marks her as holding it, so she shows on the Roster and in the Black cards list.",
        ],
      },
    ],
  },
  {
    // The history of changes to the records, shown under replies and in the Changes tabs (runtime/recordChanges.js).
    id: "2026-12-record-changes",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "See What Was Saved, and Undo It",
        items: [
          "Under every Advisor reply that changes your records, you now see what it saved (for example \"Nights: Mia +1 · Possessions: + Rolex (Wardrobe) · Fortune: −$40k\"), with an Undo button.",
          "If the Advisor tells of a change but nothing was saved, press \"Save changes from this message\" and the game saves what the message describes.",
          "A new Changes tab in the Household and the Character sheet lists every change to your records, newest first: what changed, when, and who changed it (the Advisor, Velvet, a time skip or you). Each has its own Undo.",
          "An undo also takes back any later change to the same records, and the button says so first. A time skip's changes are undone with Rollback.",
        ],
      },
    ],
  },
  {
    // The Advisor's household view, its profile line and group-chat filing (household.js advisorPeopleLines, main.jsx fileGroupReplies).
    id: "2026-12-advisor-household",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "The Advisor Knows Your Household",
        items: [
          "The Advisor now knows each woman in your Household: what she is to you, your nights together, your children, who she is and the last thing the chronicle says of her. It no longer has to guess.",
          "The Advisor can now write a woman's profile when you tell it about her.",
          "In a group chat with several advisors, household, character sheet and science changes are now saved, as they are one to one, and the raw lines no longer show in the chat.",
        ],
      },
    ],
  },
  {
    // The Advisor's items land in the category they mean (runtime/character.js categoryOf, readCharacterLines).
    id: "2026-12-possession-categories",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Possessions Go Where They Belong",
        items: [
          "Items the Advisor adds to your character sheet now land under the right heading in Possessions: a \"Vehicle\" goes to Vehicles, \"Jewellery\" to Wardrobe, a \"Property\" to Properties. Before, anything not named exactly as the heading ended up in Other.",
          "An item with no category is placed by its name, so a silk suit goes to Wardrobe and a sword to Weapons.",
          "Items the Advisor wrote a little differently are no longer lost, for example ones without \"name:\" or with the words in another order.",
          "Things your character gives away, uses up or loses now come off Possessions: a gift handed over, a bottle opened, a car wrecked. The Advisor and time skips record them, one at a time from a stack.",
          "Giving a woman your black card in the Household takes one off the black cards in Possessions, and taking it back puts one back.",
        ],
      },
    ],
  },
  {
    id: "2026-12-black-cards-list",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Black cards on the Roster",
        items: [
          "The Roster has a Black cards list: everyone holding your card, a click from her profile, with Take it back beside each.",
          "A woman you give your card stays on Talking to even once she is a lover.",
          "Giving cards to several women at once, or taking several Brides at once, now files each of them on her own.",
        ],
      },
    ],
  },
  {
    id: "2026-12-chronicle-list",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Easier household lists",
        items: [
          "Each chronicle entry now shows its date and who it is about, with the first two lines of it; click it to read the rest.",
          "The newest 20 show first, and Show more brings older ones.",
          "A search box finds every entry about one woman, a place or anything else you type.",
          "The Roster, lovers, the order, pregnancies, children and arrangements work the same way: long lines fold to two until clicked, 20 at a time, and a search box once a list grows long.",
        ],
      },
    ],
  },
  {
    id: "2026-12-longer-chronicle",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Fuller chronicle entries",
        items: [
          "A chronicle entry can now hold a whole meeting, three times as long as before.",
          "Long entries are no longer cut short, so the end of the story stays in.",
        ],
      },
    ],
  },
  {
    id: "2026-12-arrangements-and-nights-both-count",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Arrangements no longer hide your nights",
        items: [
          "A woman with a daily arrangement now has her other nights counted too: the night report adds to her log beside the arrangement.",
          "Before, the arrangement's night took her place in the log for that day, so the night itself was not counted.",
          "A night missed this way can be added again by giving its night report to the Advisor.",
        ],
      },
    ],
  },
  {
    id: "2026-12-arrangement-picker",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Simpler standing arrangements",
        items: [
          "Set up a standing arrangement by picking: tick who it is with, choose how often from a list, and set the dates with a calendar.",
          "Give each time its numbers, such as +1 blowjob and +1 swallowed, and every time skip adds them to her line of the log for each day it covers.",
          "One arrangement can include several women, or a whole rank of the order: each gets her own night logged.",
          "An arrangement written in words before keeps working; open it with Edit to give it numbers so it counts.",
        ],
      },
    ],
  },
  {
    id: "2026-12-several-nights-a-day",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Every night counts, even on the same day",
        items: [
          "A second or third night with the same woman on the same day is now added to the bedroom log.",
          "Before, only the first night of each day was counted.",
          "The same night report pasted twice is still counted once.",
        ],
      },
    ],
  },
  {
    id: "2026-12-roster-only-real-lovers",
    kind: "minor",
    date: "2026-12-09",
    channel: "beta",
    banners: [
      {
        title: "Only real lovers on the Roster",
        items: [
          "After a night, the Roster and the bedroom log now take in only the women the night report counts.",
          "The choices offered after a scene, and lines spoken by voices, are no longer added to your lovers by mistake.",
          "If any crept in before, remove them from the Roster once and they will stay off.",
        ],
      },
    ],
  },
  {
    id: "2026-12-history-fold-on-its-own",
    kind: "minor",
    date: "2026-12-08",
    channel: "beta",
    banners: [
      {
        title: "Time skips no longer slow down as your story grows",
        items: [
          "Every few rounds the game writes your older events into a short history the AI reads instead of every event in full.",
          "That job now runs on its own, quietly, after a time skip has finished, instead of being loaded onto the time skip itself.",
          "Time skips stay quick, and no longer get cut off and asked again when there was a lot of history to write up.",
          "Nothing you can see changes: your events, chats and records are all kept in full.",
        ],
      },
    ],
  },
  {
    id: "2026-12-only-drawn-regions",
    kind: "minor",
    date: "2026-12-08",
    channel: "beta",
    banners: [
      {
        title: "Only the land on your map",
        items: [
          "On a scenario with its own map, the AI is now told only about the regions that map draws.",
          "Countries left over from the world map it was built on, which held no land you could see, no longer show up as powers in the story.",
          "The number of regions the AI is told your map has now matches the map.",
        ],
      },
    ],
  },
  {
    id: "2026-12-chat-only-rules",
    kind: "minor",
    date: "2026-12-08",
    channel: "beta",
    banners: [
      {
        title: "Rules just for your chats",
        items: [
          "Scenarios have a new Chat-only Rules box, beside the Simulation Rules in the scenario editor.",
          "Only the Advisor and the channels your Household tab keeps private read it.",
          "Time skips and the rest of the game never get it, so a scenario with long rules for its chats makes time skips faster and cheaper.",
        ],
      },
    ],
  },
  {
    id: "2026-12-statement-answers",
    kind: "minor",
    date: "2026-12-08",
    channel: "beta",
    banners: [
      {
        title: "Your statements get answers",
        items: [
          "Your published statements now always get a reaction: the next time skip shows how the people you addressed answered, or chose to stay silent.",
          "If a time skip skips one, you are told, and the next time skip must answer it first.",
          "The event that answers your statement is never dropped from the timeline as too small, so the answer you got is always the one you see.",
          "Disasters and other great events now change the numbers of everyone they hit, such as population, health, refugees and stability.",
        ],
      },
    ],
  },
  {
    // A quote the model wrote into a Rostra post's words is taken out of them (socialFeed.js quoteLeadOf).
    id: "2026-12-rostra-quote-lead",
    kind: "minor",
    date: "2026-12-08",
    channel: "beta",
    banners: [
      {
        title: "Rostra Posts Read Clean",
        items: [
          "Rostra posts no longer open with \"quote: p50 —\" or similar when the AI writes the post it is answering into the words.",
          "The post being answered still shows underneath, as a quote should.",
          "Posts already in your feed with this are cleaned up the next time the game loads them.",
        ],
      },
    ],
  },
  {
    // A skip that loops partway through keeps the events written before the loop (jsonSalvage.js parseEventsBeforeLoop).
    id: "2026-12-skip-loop-keep",
    kind: "minor",
    date: "2026-12-08",
    channel: "beta",
    banners: [
      {
        title: "Faster Time Skips When the AI Loops",
        items: [
          "When the AI gets stuck repeating itself partway through a time skip, the events it had already written in full are now kept. The skip no longer throws them away and starts over.",
          "That makes a skip on a model prone to looping finish in about half the time: one request instead of two.",
          "If nothing was written in full before the loop, or what's left doesn't hold up, the skip asks again as before.",
        ],
      },
    ],
  },
  {
    // Profiles and each woman's own record in her chat (runtime/household.js personOf, herRecordBlock).
    id: "2026-12-household-profiles",
    kind: "minor",
    date: "2026-12-08",
    channel: "beta",
    banners: [
      {
        title: "Her Profile, and Her Own Record",
        items: [
          "Click any woman's name in the Household to open her profile: everything the records hold about her on one card, with buttons to the tabs she appears in.",
          "Add a profile for anyone: who she is, her life, what she likes. Velvet can write profiles too when you tell her about someone.",
          "Each woman's own chat now knows her own record with you: her rank, your nights together, her children by you and what you've promised her. She never sees anyone else's.",
          "At a table chat each woman is shown only her own record, and the others there don't hear of it.",
          "A woman's chat no longer sees chronicle entries that name another woman, and a contact's profile now has a button back to the Roster.",
        ],
      },
    ],
  },
  {
    // The household's order list, contacts and standing arrangements (runtime/household.js).
    id: "2026-12-household-order",
    kind: "minor",
    date: "2026-12-08",
    channel: "beta",
    banners: [
      {
        title: "More in the Household",
        items: [
          "A new Order tab lists your Order's members by rank. Raise or lower a sister there, or let Velvet do it as she announces promotions.",
          "The Roster now shows who you're talking to: anyone you message is added with your number, and you can mark who has your black card.",
          "Standing arrangements: set up regular nights with someone, or with a whole rank such as the Buds. Every time skip logs the nights they cover in the Bedroom Log.",
          "Velvet, Scarlet and the Advisor can add, change and end all of these as you talk to them, and the Order's own channel is shown its members.",
          "Arrangements now understand every other day, twice a week and three times a week, and a weekly one comes round even when your time skips are shorter than a week.",
          "A night report no longer puts a woman in the Order because a name in her line, like a partner called Rose, looks like a rank.",
          "Velvet's and Scarlet's records stay quick to read in a long game: only the latest chronicle entries, contacts and lovers are printed for them, and the panel still keeps everything.",
          "The Order's own channel can now record promotions as Velvet announces them.",
          "Technology effects can be written in plain words, such as industrial capacity +10 or military technology +15, and research can be made free by setting its cost scale to 0.",
        ],
      },
    ],
  },
  {
    id: "2026-12-skip-city-places",
    kind: "minor",
    date: "2026-12-08",
    channel: "beta",
    banners: [
      {
        title: "Faster time skips on maps with many cities",
        items: [
          "The AI now knows which region each city is in and who holds it, so a time skip no longer stops to look cities up one at a time.",
          "That makes time skips quicker and much cheaper on keys that let the AI look things up as it writes.",
          "A city you renamed is shown to the AI by its new name.",
          "It also no longer stops to look up the names of the other powers, or the regions your cities are in.",
          "Satellites, space stations and Moon or Mars bases that a time skip launches now appear in space, even when the story forgets to place them.",
        ],
      },
    ],
  },
  {
    // An answer that runs away into repeating itself is stopped mid-stream (runawayAnswer.js, streamAssembly.js)
    // and asked for once more (gameplay.js runJsonTask), where one cut at the output limit is not; and a relation
    // written inside an event keeps its summary (jumpAnswerShelves.js withEventNumbers).
    id: "2026-12-runaway-answers",
    kind: "minor",
    date: "2026-12-08",
    channel: "beta",
    banners: [
      {
        title: "Time skips recover from a stuck AI",
        items: [
          "When the AI gets stuck repeating itself, whether the same few characters or the same lines with the numbers counting up, the game now stops it within seconds instead of waiting minutes for it to run out.",
          "That time skip is then asked for once more, instead of ending in a placeholder turn.",
          "A change in relations that the AI writes inside one of its events now keeps its description.",
        ],
      },
    ],
  },
  {
    // A folded skip's ceiling only where the skip may reach Gemini (main.jsx taskMayReachGemini): the board and the
    // history fold went with no skip of a scenario with a long stat sheet. And an event's concerns and places written
    // inside its impacts moved onto it (jumpAnswerShelves.js EVENT_FIELDS_IN_IMPACTS), and a place copied as the game
    // keeps one read by its name (eventPlaces.js placesAsWritten).
    id: "2026-12-board-and-history",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Projects and history return to time skips",
        items: [
          "Time skips now update the Projects board and keep the campaign's history again. In scenarios with a large stats sheet they were left out of every skip unless you used Gemini.",
          "Events no longer lose the countries they concern or their places on the map when the AI writes them in the wrong part of its answer.",
          "A place the AI copies from an earlier event is now found on the map again instead of being dropped.",
        ],
      },
    ],
  },
  {
    // The second pass of the time skip's review: a rename carries a country's laws and science records
    // (server/polityRename.js); the renaming turn's income, research and household figures go to the new name
    // (gameplay.js applySimulationResult); a manifested technology is told to the very next skip, to be written
    // (science.js skipScienceBlock).
    id: "2026-12-rename-fixes",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Renamed countries keep their records",
        items: [
          "When a country is renamed, its laws stay in its Laws panel and time skips can still amend or repeal them.",
          "The tech shield keeps holding a rival back after the rival is renamed, and what you shared with it and its breakthroughs follow the new name.",
          "On the turn your own country is renamed, that period's business income, research and household figures are no longer lost.",
          "A technology your Advisor makes real at once is now told to the very next time skip, which shows it appearing on the timeline.",
        ],
      },
    ],
  },
  {
    // The time skip's review: its laws, Character sheet and science lines kept when written as a list
    // (gameplaySchemas.js PLAYER_RECORD_LIST_KEYS); Rostra's posts after a skip never written into a game where it was
    // undone or cut short (socialFeed.js rostraWaveStands); a breakthrough's event tagged Military or Economy
    // (science.js breakthroughTag).
    id: "2026-12-skip-review-fixes",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Time skip fixes",
        items: [
          "Laws, science news and changes to your Character sheet from a time skip are no longer lost when the AI writes them as a list.",
          "Undoing a time skip, or stopping it part-way, while Rostra is still writing its extra posts no longer leaves posts from the undone days in your feed.",
          "Breakthrough events on the timeline now keep a tag: Military for those that strengthen your forces or open a new unit type, Economy for the rest.",
        ],
      },
    ],
  },
  {
    // Territory that moves: each border's regions for the skip (regionVocab.js buildFrontierRegionsText), and a capture
    // asks no more troops than the taker fields, none of a power with no army (storyMarch.js).
    id: "2026-12-territory-fixes",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Borders that move",
        items: [
          "Time skips are now shown the regions along every border by their names on your map, so fighting there is written with regions that exist and the map actually moves.",
          "A country no longer needs more troops near a region than it has in its whole army to take it, and one with no army on the map can take a region when the story says so.",
          "The story is reminded that a region only changes hands when the event records it, not just when the event describes it.",
        ],
      },
    ],
  },
  {
    // A new game takes the player's records from its scenario as set up, never as a played game left them
    // (server/scenarioRecords.js), and a discovery it began with is not fresh news (science.js skipScienceBlock); and
    // secret powers are left out of what the people the player chats with are told (character.js presenceCharacterBlock);
    // and a technology's effect moves only a figure the sheet holds (science.js withNativeEffect), below 0 where the
    // sheet sets no minimum (statBoundsFrom).
    id: "2026-12-scenario-clean-start",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Fixes from the review",
        items: [
          "A new game made from a scenario now starts with its tech tree, labs, scientists and discoveries, but never another game's research in progress, rivals' breakthroughs, shared technology or tech shield scores.",
          "Its household starts with its people and settings, without another game's bedroom log or chronicle, and the Character sheet without its Fortune history.",
          "Its laws start as enacted, without repealed laws or old amendments, and technologies a scenario starts with are no longer announced as brand-new breakthroughs.",
          "Powers on your Character sheet marked secret are no longer told to the people you chat with, so other leaders can't let slip something they shouldn't know. The Advisor still knows them.",
          "A technology's effect now only changes figures your country's sheet already has. Before, an effect on a figure the sheet lacked, such as stability or energy autonomy, set it almost from zero, which hurt more than it helped.",
          "A technology can now lower a stat below zero when your scenario's stat sheet gives that stat no minimum, as the rest of the game already allows.",
        ],
      },
    ],
  },
  {
    // Review fixes: the table's presence block, possessions restated, laws restated, science lists capped, real locks,
    // and Rostra's post counts fitted to what a skip keeps (socialFeed.js skipPostRange, wavePostRange).
    id: "2026-12-records-fixes",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Fixes for the new records",
        items: [
          "Group chats now know your character's body, powers and health from the Character sheet, as one-to-one chats already did.",
          "Mentioning something your character already owns no longer counts as buying another one.",
          "A law the story only repeats is no longer marked as amended.",
          "Time skips are told only your latest discoveries, so a long game's science no longer crowds out the story.",
          "Technologies that unlock things that aren't units in your scenario no longer show as locked units.",
          "Rostra's Normal and More settings no longer ask a time skip for more posts than it can keep, so long time skips answer sooner. What they wanted beyond that comes in the second wave of posts instead.",
        ],
      },
    ],
  },
  {
    // Ten tiers, research up to 5x faster when far ahead, and effects on the game's own figures (science.js
    // NATIVE_EFFECTS, withTechEffects).
    id: "2026-12-future-tech",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Science past the present day",
        items: [
          "The tech tree now goes to tier 10. Tiers 6 to 10 are technology beyond anything on Earth, and a field with a score of 120 already knows tier 6.",
          "Research keeps getting faster the further ahead you are, up to five times the normal speed, so a score past 100 still counts.",
          "A technology's effects can now change how the game plays: your forces' weapons and training, your yearly economic and population growth, how far you power and feed yourself, and your stability.",
          "Each breakthrough's event and ATLAS's letter say in plain words what it changed.",
        ],
      },
    ],
  },
  {
    // Technologies' effects (science.js parseEffects, settleResearch), each breakthrough an event of the game's own
    // (gameplay.js scienceBreakthroughs), and what discoveries let the player do told to the skip (scienceSheetText).
    id: "2026-12-tech-effects",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Technologies that change things",
        items: [
          "A technology can now have effects: stat changes it makes once, the moment it is discovered. Add them on the Tech tree, or ask the Advisor to give the higher tiers real effects.",
          "Every breakthrough now appears on the timeline as its own event, even when the time skip forgets to mention it.",
          "Time skips are told what each discovery lets your country do, so later events show it in use.",
          "The Advisor now only unlocks your scenario's real unit types, and knows your stats' names for effects.",
        ],
      },
    ],
  },
  {
    // A scenario's laws, household, character and science reach a new game (TEMPLATE_WORLD_OVERRIDE_KEYS), and the
    // Character sheet's body, powers and health reach every chat (character.js presenceCharacterBlock).
    id: "2026-12-scenario-records",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Scenarios carry your records",
        items: [
          "A scenario can now start with its laws, Character sheet, household settings and tech tree already filled in, and every new game made from it begins with them.",
          "Everyone you talk to now sees your character's body, powers and health as the Character sheet keeps them, so a scenario no longer needs them written into its rules.",
          "Powers marked secret still work in every scene, but the people you talk to don't know about them until you show or tell them.",
        ],
      },
    ],
  },
  {
    // Rostra's posts after a skip arrive in time and are never lost (gameplay.js refreshRostraAfterSkip), the skip
    // writes as many as the player picks (socialFeed.js SKIP_POST_AMOUNTS), and For you is in arrival order.
    id: "2026-12-rostra-timing",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Rostra keeps up",
        items: [
          "The posts written after each time skip now arrive much sooner, and are never lost when you skip again before they are done.",
          "Each time skip writes more posts itself. Pick Fewer, Normal or More at the top of For you.",
          "For you now shows posts in the order they arrived, so late posts appear at the top instead of under newer ones.",
          "A line at the top of For you tells you when more posts are on their way.",
        ],
      },
    ],
  },
  {
    // The Science panel's switches (GameUI/science.jsx) read the box on the click, not inside the save that runs later.
    id: "2026-12-science-switches",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Science switches fixed",
        items: [
          "The Science panel's \"Choose research automatically\" switch now stays on when you tick it. Before, every click quietly turned it back off.",
          "The Tech shield switch on the Rivals tab had the same fault and now stays on too.",
          "Automatic research picks from your tech tree, so if the tree is empty, ask the Advisor to draw one up and your labs will start on it at the next time skip.",
        ],
      },
    ],
  },
  {
    // Rostra's people (runtime/rostraPeople.js, GameUI/social.jsx): a second wave of posts after each time skip
    // (AI/gameplay.js refreshRostraAfterSkip), profiles, follows and a Following feed, and direct messages answered
    // at once (answerRostraMessage) and told to the next time skip.
    id: "2026-12-rostra-people",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Rostra, with people in it",
        items: [
          "Rostra is much busier: after every time skip a second wave of posts arrives, with more leaders, journalists and ordinary people answering the period's news, each other and you.",
          "Click anyone's name or picture to open their profile: who they are, how many follow them, and everything they have posted.",
          "Follow the people you care about, and read only them on the new Following feed at the top of Home.",
          "A new Messages tab: send anyone a private message and they answer straight away, in their own voice. They can bargain, refuse, confide, or leave you on read.",
          "What you say in private stays between the two of you, unless someone leaks it, and the next time skip carries out what was agreed or threatened.",
        ],
      },
    ],
  },
  {
    // The tech shield (runtime/science.js holdRivals, heldSheet, withScienceEffects): no theft of the player's technology,
    // no other power rising in a field but by what is shared; manifesting; the scenario's own ladder of known tiers.
    id: "2026-12-tech-shield",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "The tech shield",
        items: [
          "A new Tech shield switch on the Science panel's Rivals tab: nobody can steal your technology, and in the fields you lead no other power's score rises past where it stands, except by what you share.",
          "Ask the Advisor to share a technology with another power: that power rises to the technology's tier in its field and keeps what it learned, even if you stop sharing.",
          "Where your scenario gives you the power, the Advisor can make a technology real at once, with no research, and the next time skip shows it.",
          "Settings now set the score at which a field's first tier is known and the points for each tier after it, so a scenario where 35 means commercial fusion counts fusion as known.",
          "The story is shown what each science score means on your scenario's own scale, so a lead of a few points reads as the generation it really is.",
        ],
      },
    ],
  },
  {
    // The player's science measured by their standing (runtime/science.js withKnownTechs, fieldStanding, standingText):
    // tiers known by a field's score, pace against the other powers' average, and the comma-written [SCIENCE] lines read.
    id: "2026-12-science-standing",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Science that knows where you stand",
        items: [
          "Your country's score in each science field now counts: every 20 points is a tier of that field you already know. Those technologies show as Known on the tech tree and are never researched again.",
          "Research is faster the further your country is ahead of the other powers in that field, and slower when it is behind.",
          "The story is told where you stand in each field, so a rival's breakthrough in a field you lead is told as them catching up, not as overtaking you.",
          "The Advisor's science changes are read correctly even when written with commas, so the tech tree no longer fills with garbled entries.",
          "A new switch on the Research tab lets the game choose your research: every time skip, each idle lab starts the next technology of its field, lowest tier first.",
        ],
      },
    ],
  },
  {
    // The player's science (runtime/science.js, GameUI/science.jsx): a tech tree, research the game moves every time
    // skip, labs and scientists, discoveries that raise the field stats, rivals and thefts, and units locked until
    // their technology is found.
    id: "2026-12-science",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Science",
        items: [
          "A new Science button in the bottom bar holds a tech tree by field and tier: each technology can be researched once everything it needs is discovered.",
          "Research moves on its own every time skip, paid from the stat you choose. Its pace comes from its tier, its funding, the field's stat, its lab and scientists, and how much the field has already discovered.",
          "A finished project is a discovery that raises its field's stat, and the next time skip shows it being announced and put to use.",
          "A technology can unlock your own unit types: until it is discovered, the world is told you cannot field them.",
          "Other powers' breakthroughs, stolen technology both ways, and what happens to your labs and scientists are recorded as the story tells them. Ask the Advisor to draw up a tree for your scenario.",
        ],
      },
    ],
  },
  {
    // The player's character sheet (runtime/character.js, GameUI/character.jsx): businesses paying into Fortune each
    // time skip, possessions, body, powers and health, changed by the Advisor and the time skips as the story goes.
    id: "2026-12-character",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Character sheet",
        items: [
          "When you play one person, a new Character button in the bottom bar keeps what you own, are and can do: your businesses, possessions, body, powers and health.",
          "Your businesses pay you every time skip: the game adds each one's income, at your share, to your Fortune and lists it with every purchase and sale.",
          "Buying or selling something in the story moves your Fortune by exactly its price, worked out by the game rather than the AI.",
          "The Advisor sees the whole sheet and keeps it up to date as you play, and time skips record what their events do to your holdings and health.",
          "Possessions can be kept secret from the world, and an injury heals by itself when a time skip passes its date.",
        ],
      },
    ],
  },
  {
    // The household's records (runtime/household.js, GameUI/household.jsx, AI/householdFiling.js): kept by the game for
    // a scenario's keepers, filed from their replies and the Advisor's reports, with births, reminders and private channels.
    id: "2026-12-household",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Household records",
        items: [
          "In a scenario with record keepers, a new Household button in the bottom bar holds the roster, the bloodline, a dated chronicle, and the lovers with a log of nights. Everything can be changed by hand.",
          "The keepers read the records as they stand with every message and update them as you talk, so names and counts no longer drift in long chats.",
          "The Advisor's night and household reports are filed into the records as they are written: no more copying them between chats.",
          "A pregnancy is born when a time skip passes its due date, and the keeper writes to you about births and anything due in the coming days.",
          "The keepers' channels stay private: time skips and other characters never read them, and the Brides and Children stats follow the records.",
        ],
      },
    ],
  },
  {
    // The laws panel (GameUI/laws.jsx, runtime/laws.js): a country's laws, told to every reading with the simulation rules.
    id: "2026-12-laws",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Laws",
        items: [
          "A new Laws button in the bottom bar opens your country's laws, sorted by area: government, economy, security, rights and more.",
          "Proclaim a law with a title, a one-line summary and what it says. It stays in force until you repeal it, and you can amend it at any time.",
          "A law you proclaim, amend or repeal counts as one of your orders for the next time skip, which shows it being carried out and how the country and the world react.",
          "Laws you agree in a chat, or that the story has your government pass, are filed in the panel on their own, marked as from the story.",
          "Repealed laws are kept in the record, and a law proclaimed by mistake can be struck from it.",
        ],
      },
    ],
  },
  {
    // Space on the globe: the space family of structures (runtime/markerFamily.js spaceBodyOf) drawn by Map/spaceScene.js
    // (Map/SpaceLayer.jsx), and the rocket launch strike (runtime/strikes.js "rocket launch", Map/strikeScene.js planLaunch).
    id: "2026-12-into-orbit",
    kind: "major",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        theme: "orbit",
        title: "Into Orbit",
        subtitle: "Space on the globe",
        lead: "Satellites, space stations and bases on the Moon and Mars now appear on the globe where they are, the map can turn into the Moon or Mars, and rocket launches play on the map.",
        sections: [
          {
            heading: "Satellites and stations",
            icon: "star",
            items: [
              "When the story puts a satellite or a space station up, it circles the Earth on the globe in its owner's colour, its orbit drawn faintly round the planet.",
              "Stations fly higher and slower than satellites. Each is named while there are few enough to read.",
              "Zoom out to the globe to see them: the flat map does not show them.",
              "Click a satellite or a space station on the globe to open it, as you would anything on the ground.",
              "Something new in orbit is ringed by a pulse as it arrives.",
              "A satellite destroyed in orbit leaves a cloud of grey debris strung along its orbit.",
            ],
          },
          {
            heading: "The Moon and Mars",
            icon: "sun",
            items: [
              "The Moon hangs where it really is tonight, lit as the real Sun lights it, and every base on it shines in its owner's colour, named.",
              "Mars is a small red point among the stars, its bases named beside it.",
              "The new Moon key beside Political and Diplomatic turns the map into the Moon itself: its real surface, flat or as a globe, with every base on it in its owner's colour and named. Click one to open it.",
              "Each base on the Moon claims the ground round it in its owner's colour, more once it is working, outlined so it stands out. Where two powers' claims overlap the ground is contested, and striped.",
              "Mars has a key of its own beside it: its real surface, with its bases and their claims, the same way.",
              "Click the Moon or Mars in the globe's sky to go there.",
              "A base built on the Moon or Mars stands at a real place the story names, such as Shackleton Crater or Jezero Crater. The Game Master can put one where he clicks on the Moon or Mars.",
              "As a globe, the Moon's and Mars's poles show their real ground, and the Earth hangs in the Moon's sky.",
            ],
          },
          {
            heading: "Launches",
            icon: "plane",
            items: [
              "When an event tells of a rocket launch, the rocket lights in a cloud of smoke, climbs from its launch site on its flame, drops its first stage high up and is gone.",
              "A rocket reaching orbit ends in a flash high up, and what it carried pulses as it arrives.",
              "An anti-satellite strike climbs from its launch site and bursts against a satellite in orbit, leaving debris.",
              "While you look at the Moon or Mars, events on the Earth leave the map where it is. Going to an event's place takes you back to the Earth.",
              "Scenario makers and the Game Master can place satellites, stations and Moon and Mars bases themselves.",
              "With Reduce motion on, everything in space holds still.",
            ],
          },
        ],
        button: "Look up",
      },
    ],
  },
  {
    // Repeats on no storyline held to their parties (AI/nativeTimelineCurator.js repeatPriorsOf), the stats refresh made due by
    // a major event (AI/statsRefresh.js majorStatsEventSince), world direction's rules summary (AI/rulesExcerpt.js) and
    // scripted conditions that find a renamed polity (AI/scriptedEventResolution.js currentPolityKey).
    id: "2026-12-steadier-world",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "A steadier world",
        items: [
          "A time skip that tells something again, a deal signed twice or the same briefing given twice, is now caught even when it belongs to no storyline.",
          "A major event no longer waits for the stats refresh: the countries it concerns have their stats brought up to date after the time skip that brings it.",
          "Scenario makers can write a short rules summary in World direction, for the spy reports, intelligence assessments and stat sheets that cannot read long rules whole.",
          "A scripted event still happens when a country it names has been renamed during play.",
        ],
      },
    ],
  },
  {
    // Formations of the map sent onto a battlefield from the war room (runtime/fronts/sendIn.js, GameUI/warRoomFormations.jsx),
    // and a scenario's own unit types shown by their marks there.
    id: "2026-12-war-room-formations",
    kind: "minor",
    date: "2026-12-07",
    channel: "beta",
    banners: [
      {
        title: "Your formations in the war room",
        items: [
          "The war room now lists your land formations: those fighting on the battlefield, and those on the map that are not.",
          "Send in any of them, however far from the line, and it comes onto the battlefield when time next passes, on your deployment line if you drew one.",
          "A scenario's own unit types fight there as what they are, and the battlefield shows them by their own mark and name.",
          "Reinforcements of a scenario's own unit types keep their type when they reach a battlefield.",
          "A formation that joins a battle after you ordered the line forward joins that attack, instead of standing on the old hold.",
        ],
      },
      {
        title: "Shields and your own arsenal",
        items: [
          "A scenario can now put a country under a Divine Shield: no battlefield can take its ground, and enemy troops stop at its edge.",
          "A shielded country glows with a wall of light along its border, and flashes wherever enemy attacks strike it in vain.",
          "A scenario's own unit types can have a strike of their own, which plays on the map when they fight: a war robot firing lasers from its eyes, say.",
          "A scenario's own aircraft fly over the battlefields as themselves, shown by their own mark.",
          "Aircraft over a battlefield now fight: dogfights where both sides fly, and bombs bursting on the enemy's troops.",
          "An orbital beam is now heard as well as seen: an ion cannon's shot sounds as each beam begins to charge.",
        ],
      },
      {
        title: "Write to anyone",
        items: [
          "The Contacts list has a Message anyone key: write to any person in the world, not only to governments.",
          "Name them and, if you like, say who they are: they answer as themselves, in their own voice.",
          "Someone the world already knows by that name is written to as they are, and a channel already open with them opens again.",
        ],
      },
    ],
  },
  {
    // The arsenal: the strikes after the orbital beam, in runtime/strikes.js (STRIKE_WEAPONS), each drawn by
    // Map/strikeScene.js (and its shapes by Map/strikeCustomLayer.js); the story is told them in Game/AI/gameplay.js.
    id: "2026-12-arsenal",
    kind: "major",
    date: "2026-12-01",
    channel: "beta",
    banners: [
      {
        theme: "arsenal",
        title: "The Arsenal",
        subtitle: "Fourteen new strikes on the map",
        lead: "When an event tells of a strike, the map now plays many more kinds of it: drones, paratroopers, gas and smoke, lasers, a gravity bomb, fireworks, a war robot that fires lasers from its eyes, and a tear in reality itself.",
        sections: [
          {
            heading: "Drones and paratroopers",
            icon: "plane",
            items: [
              "A single attack drone dives onto its target, and several come in a wave, hitting one after another.",
              "A drone swarm of quadcopters circles its target, then dives on it one drone at a time.",
              "Paratroopers jump from transport aircraft over their target and drift down by parachute.",
            ],
          },
          {
            heading: "Gas, smoke and fire",
            icon: "rain",
            items: [
              "Chemical, smoke and incendiary missiles leave drifting clouds of green gas, grey smoke or burning red haze.",
              "White phosphorus bursts above its target and rains burning streamers down before its white smoke rolls in.",
            ],
          },
          {
            heading: "Lasers, pulses and gravity",
            icon: "sun",
            items: [
              "A red laser locks on and slices across its target, leaving a molten cut that cools to char.",
              "A colossal war robot looms up where it stands and fires red lasers from its eyes.",
              "An electromagnetic pulse puts a place's lights out until its power comes back.",
              "A gravity bomb caves its target in, then snaps back in a vast shock wave that leaves a black scar.",
              "A reality tear rips the map open onto the void behind it, and for a moment breaks your screen too.",
            ],
          },
          {
            heading: "Celebrations",
            icon: "star",
            items: [
              "A prank bomb bursts into glitter and confetti that flutters down over its target.",
              "A firework display lights up the sky over a city, ending in a finale.",
            ],
          },
          {
            heading: "Defences",
            icon: "wall",
            items: [
              "A shield dome rises over a place and stands while the strikes play. Those it stops break on it in ripples of light.",
              "When an event tells of missiles or aircraft shot down by a Tesla coil, the map now shows it.",
              "The coil near the target gathers its charge, then lightning leaps up, flickers and forks, and strikes them down before they arrive.",
            ],
          },
        ],
        button: "To the range",
      },
    ],
  },
  {
    // Orbital beams: runtime/strikes.js "orbital beam" (BEAM_WEAPONS), drawn by Map/strikeScene.js planBeam/beamItemsAt; the story is
    // told it in Game/AI/gameplay.js, and writes it by its name like every other weapon.
    id: "2026-11-orbital-beams",
    kind: "minor",
    date: "2026-11-26",
    channel: "beta",
    banners: [
      {
        title: "Beams from orbit on the map",
        items: [
          "An ion cannon, an orbital laser or any other beam from the sky is now played on the map when an event tells of one.",
          "The beam gathers high above, comes down onto its target and burns there, leaving a scorch that glows on after it.",
          "A beam that is deflected stops on a shield above its target, which ripples where it meets it.",
        ],
      },
    ],
  },
  {
    "id": "2026-11-interactive-event-history",
    "kind": "major",
    "date": "2026-11-21",
    "channel": "beta",
    "banners": [
      {
        "theme": "campaignRecords",
        "scene": "history",
        "title": "Your decisions, remembered",
        "subtitle": "THE CAMPAIGN ARCHIVE",
        "lead": "The history you make is now easier to revisit, preserve and share.",
        "sections": [
          {
            "heading": "Interactive Events",
            "icon": "book",
            "items": [
              "Play interactive scenes in a roomier dedicated window.",
              "Reopen completed new scenes to read the original choices, your decisions and the responses.",
              "Same-day scenes are grouped with the preceding time skip in Events."
            ]
          },
          {
            "heading": "Campaign Lore",
            "icon": "note",
            "items": [
              "Open Campaign Lore in the Game menu to select world or player-focused history by date.",
              "Export or copy retained history as Markdown or JSON without an AI request.",
              "Choose whether to include private conversations, Actions, and interactive scene transcripts.",
              "Request an AI-written chronicle with references to actual recorded events."
            ]
          },
          {
            "heading": "Earlier events",
            "icon": "eye",
            "items": [
              "Browse earlier recorded events beyond the recent-turn picker, with search and category filters.",
              "Open older event records directly without rewinding your campaign."
            ]
          }
        ]
      },
      {
        "theme": "campaignRecords",
        "scene": "speech",
        "title": "Words that reach the world",
        "subtitle": "OFFICIAL PUBLIC COMMUNICATIONS",
        "lead": "Ask your advisors to help you address the public, then decide exactly what your government says.",
        "sections": [
          {
            "heading": "Draft and publish",
            "icon": "phone",
            "items": [
              "Ask your chief advisor or a domestic minister to draft an official statement in a single-player campaign.",
              "Review and edit the issuer, audience, title and wording before explicitly publishing.",
              "Address your own people, foreign populations, the international community or an institution."
            ]
          },
          {
            "heading": "A public record",
            "icon": "people",
            "items": [
              "Published statements enter campaign history and can shape the next time skip.",
              "Discuss or cancel drafts, and withdraw published statements before time advances.",
              "Advisors can discuss relevant public Rostra posts when social media is enabled."
            ]
          }
        ]
      },
      {
        "theme": "campaignRecords",
        "scene": "finance",
        "title": "Finance your projects",
        "subtitle": "FROM AGREEMENT TO INVESTMENT",
        "lead": "Turn recorded government loans into real project financing, with separate approval and disbursement.",
        "sections": [
          {
            "heading": "Review the terms",
            "icon": "book",
            "items": [
              "Review signed loan terms and actual disbursements from recorded campaign events.",
              "Use optional AI-assisted extraction, then confirm the amounts, accounting equivalent and existing debt treatment yourself.",
              "Available in single-player monetary campaigns; negotiated promises alone do not create funds."
            ]
          },
          {
            "heading": "Fund and repay",
            "icon": "gear",
            "items": [
              "Earmark finite cash or supplier payments for eligible projects, with interest, repayments and arrears tracked separately.",
              "Return unused funds and track outstanding loan principal in national debt.",
              "Project funding and completion estimates account for financing commitments."
            ]
          }
        ]
      },
      {
        "theme": "campaignRecords",
        "scene": "scenario",
        "title": "More control over history",
        "subtitle": "SCENARIO RULES AND EVERYDAY IMPROVEMENTS",
        "lead": "Give scenario authors more precise starting conditions and make the everyday campaign easier to use.",
        "sections": [
          {
            "heading": "Scripted events",
            "icon": "flag",
            "items": [
              "Require a country to be human-controlled or not human-controlled before an event fires.",
              "Author actual war declarations, subordinate-state arrangements and capital relocations, including in weighted outcomes.",
              "Native validation checks these outcomes before accepting a turn."
            ]
          },
          {
            "heading": "Scenario creation",
            "icon": "map",
            "items": [
              "Create up to 256 Day-one facts instead of 32.",
              "Manage starting diplomatic scores and descriptions from Scenario Politics, using search and country filters.",
              "Political World, Institutions and diplomatic relations managers now follow the selected interface theme.",
              "Opt eligible custom characters into reading authored simulation rules; access is off by default."
            ]
          },
          {
            "heading": "Map and presence",
            "icon": "gear",
            "items": [
              "Adjust when polity names disappear as you zoom in under Settings, Map, Labels.",
              "Select units, cities and appropriate structures even on non-interactable territory; water placement rules still apply.",
              "Discord Rich Presence follows the current campaign date and distinguishes saves with identical names."
            ]
          }
        ],
        "button": "Return to your world"
      }
    ]
  },
  {
    // Beta Map Editor V2 (N022): one player-facing major notice for the
    // verified P12-P19B creator workflow. Date is the preview's staging date,
    // to be rechecked against the actual distribution day before publication.
    id: "2026-11-map-editor-v2",
    kind: "major",
    date: "2026-11-21",
    channel: "beta",
    banners: [
      {
        theme: "mapEditorV2",
        scene: "draft",
        title: "A World of Your Making",
        subtitle: "THE MAP EDITOR, REIMAGINED",
        lead: "A new cartographer's workshop puts the shape of the world, its borders and its places at your fingertips.",
        sections: [
          {
            heading: "Shape the map",
            icon: "map",
            items: [
              "Draw, split and repaint regions with clearer tools and precise close-up controls.",
              "Find and select territory across large maps from a dedicated region workspace.",
              "Cut regions with Scissors and undo the split in one step.",
              "Zoom from Z1 to Z24 with finer close-up steps and compact mobile controls.",
            ],
          },
          {
            heading: "Find your tools",
            icon: "gear",
            items: [
              "Dedicated workspaces bring together polities, territory, places, groups and war geography.",
              "Search and edit from the map or the accompanying lists without hunting through scattered controls.",
              "View a temporary OpenStreetMap street reference when tracing modern geography.",
              "Use Hand to pan even while adjusting a reference image; switch to Select to move or resize it.",
            ],
          },
        ],
      },
      {
        theme: "mapEditorV2",
        scene: "polities",
        title: "Give Every Country a Name",
        subtitle: "IDENTITY IS MORE THAN A BORDER",
        lead: "Build countries that are more than coloured land: their identities, governments and place in the world matter.",
        sections: [
          {
            heading: "Polity identities",
            icon: "flag",
            items: [
              "Rename polities, manage their alternative names and keep their identities distinct.",
              "Create countries before giving them territory, or preserve a polity that has no land.",
              "Create a polity with selected regions and keep its country roster visible when opening detailed information.",
            ],
          },
          {
            heading: "Starting politics",
            icon: "people",
            items: [
              "Edit government details and starting relations for the scenario's Political World.",
              "Review the changes to your scenario separately from the map's working copy.",
            ],
          },
        ],
      },
      {
        theme: "mapEditorV2",
        scene: "publish",
        title: "Make History. Keep History.",
        subtitle: "YOUR OLD WORLD STAYS YOURS",
        lead: "Bring an entirely new world to life without sacrificing the scenario you were already building.",
        sections: [
          {
            heading: "Create another world",
            icon: "star",
            items: [
              "Generate a new world and publish it as its own scenario instead of replacing established historical politics.",
              "Regions, cities and polity colours are saved with the new scenario.",
              "Custom worlds retain only their own polity colours, while ordinary stock maps keep the colours they need.",
            ],
          },
          {
            heading: "Recover and play",
            icon: "book",
            items: [
              "Verified recovery maps give you a way back before major world replacements.",
              "Save the working map, apply changes to a scenario or start a game from the world you made.",
              "Paste regions and their newly imported records together, then undo or redo the whole paste in one step.",
            ],
          },
        ],
        button: "Enter the Workshop",
      },
    ],
  },
  {
    id: "2026-11-project-currency-clarity",
    kind: "minor",
    date: "2026-11-20",
    channel: "beta",
    banners: [
      {
        title: "Clearer Project finances",
        items: [
          "Project allowances, planned costs and recorded spending now display in your selected GDP currency.",
          "Project planners distinguish the game's accounting amounts from each country's domestic currency.",
          "Changing your display currency never changes existing Project costs or funding.",
        ],
      },
    ],
  },
  {
    // Four player reports (2026-11-19), each a whole Game Master request failed over one change inside one event: board ops the
    // projects rework had removed, still in its prompt; a building with no family, refused for the landmark the game itself
    // writes; a building half nested. One change that cannot be made is now left out and said (answerImpactOps.js).
    id: "2026-11-gm-one-change",
    kind: "minor",
    date: "2026-11-19",
    channel: "beta",
    banners: [
      {
        title: "Game Master requests that go through",
        items: [
          "When one change in a Game Master request is written wrong, only that change is left out, and the preview says so. The rest of the request still goes through.",
          "Game Master requests that put up a building on the map work again.",
          "The Game Master now opens, sets back, speeds up and ends projects the way the Projects board works today.",
          "A building a time skip puts up keeps the kind of icon it was given, and stays under construction when it is still being built.",
        ],
      },
    ],
  },
  {
    // "make it so you can have diplomacy with them like cartels and shit" (the owner, 2026-11-19): a group is a party
    // to relations and agreements like a country (runtime/groupParties.js), its leadership talks as the group it is,
    // and the diplomatic map draws it. Then "dont have the numbers be hardcoded ... add a button to diplomacy chat to
    // propose deal": every agreement's effects written by the AI (runtime/agreementEffects.js), and Propose deal.
    id: "2026-11-back-channels",
    kind: "major",
    date: "2026-11-19",
    channel: "beta",
    banners: [
      {
        theme: "backChannels",
        scene: "talk",
        title: "Back Channels",
        subtitle: "Talk to the cartels, the rebels and the militias",
        lead: "Groups are now parties to diplomacy as countries are. Open a conversation with any group on the map, and its leadership answers as what it is.",
        sections: [
          {
            heading: "Talking",
            icon: "people",
            items: [
              "Start a conversation with a group from the Diplomacy panel's list, from its area on the map (Talk to their leadership), or from a country's Groups on its territory.",
              "A cartel talks like a cartel and a rebel movement like rebels, from what the group is and wants.",
              "Groups can sit in group chats beside countries, and can write to you after a time skip.",
            ],
          },
        ],
      },
      {
        theme: "backChannels",
        scene: "deals",
        title: "Deals Written in Full",
        subtitle: "Propose any deal in your own words",
        sections: [
          {
            heading: "Proposing a deal",
            icon: "book",
            items: [
              "Every conversation with a country or a group has a parchment beside the message box: Propose deal. Write the deal out in your own words and send it.",
              "Their leadership answers in the same reply, accepting, refusing or countering, and writes the treaty as the game keeps it: its kind, its parties, its term, its terms and what it does.",
              "A counter-offer comes as a card you sign or decline. Every deal in force is listed in the conversation and in a country's dossier with what it does, and you can end it there, though breaking it costs what it says.",
            ],
          },
          {
            heading: "What deals do",
            icon: "swords",
            items: [
              "No deal runs on fixed numbers: what a treaty does when it is signed, every month, when it ends and if it is broken is written by the AI from both sides' economies, their relation, their wars and the terms, and the game carries out exactly that.",
              "That holds for every agreement, alliances and trade pacts as well as truces, protection money and crackdowns. The game only keeps a single deal from changing a country overnight.",
              "Countries the AI plays make deals with each other and with groups the same way, in conversations and in the time skip.",
            ],
          },
        ],
      },
      {
        theme: "backChannels",
        scene: "map",
        title: "Groups on the Diplomatic Map",
        subtitle: "Where every group stands with you",
        sections: [
          {
            heading: "Relations view",
            icon: "map",
            items: [
              "On the Diplomatic map's Relations view, each group's area is drawn in its standing with the focus country, a crackdown in a colour of its own.",
              "The legend lists the groups apart from the countries, and a group's card shows its relation and its deals with you.",
            ],
          },
        ],
      },
    ],
  },
  {
    // "add a button to edit your submitted actions instead of only being able to delete it" (the owner, 2026-11-19).
    id: "2026-11-edit-orders",
    kind: "minor",
    date: "2026-11-19",
    channel: "beta",
    banners: [
      {
        title: "Edit your orders",
        items: [
          "Every order waiting in Your Submitted Actions has an Edit button beside Delete: change its words in place, then Save (or press Enter), or Cancel (or press Esc).",
          "An edited order keeps its place in the queue and everything it carries, such as a troop move already on the map or whom a conversation invites.",
          "Orders a time skip has carried out, or is carrying out, cannot be edited. In a shared game, orders are edited while the round is open.",
        ],
      },
    ],
  },
  {
    // After beta 0.0.147 (2026-11-18): the owner's reports of that evening (Start that did nothing, Current that did
    // nothing, a guest left in a closed game) and his asks (a name to join with, a star on played countries, a
    // Players menu, the lobby's standing text gone); and the stat sheet refresh moved to Advanced statistics. The
    // shipped cards keep their words: what changed since is said here. Then the round bar made one slim line with the
    // host's controls in a dropdown ("make this whole overlay thing not always be on screen"), in the player's theme.
    id: "2026-11-shared-games-fixes",
    kind: "minor",
    date: "2026-11-19",
    channel: "beta",
    banners: [
      {
        title: "Shared games, smoother",
        items: [
          "Pick the name other players see you by when you join a shared game; a star marks every country a person plays (click it to see who), and the game menu has a Players list.",
          "In a shared game the round bar is one slim line at the top, in your interface theme: the round, its clock, I'm ready and Players. Everything the host can do is under Host, and nothing else stays open over the map.",
          "Start never waits for good: the lobby says what it waits for, a change the host's game takes more than two minutes over is stopped, and if the game cannot start the host is told why and can press Start again.",
          "When a shared game ends for you (the host stops it, can no longer be reached, or sends you away), you are taken straight back to the main menu, which tells you why.",
          "Current on your open shared game takes you back into it, and the lobby shows only what you can do in it.",
          "The stat sheet refresh is set in a country's Advanced statistics: every 6 months of game time by default, or Off.",
        ],
      },
    ],
  },
  {
    // "build C and D, and the host can choose, but no sending api keys" (the owner, 2026-11-15): who answers a player's message to a
    // country the AI plays is the host's choice (multiplayer/host/settings.js `replies`): the host's AI, or each player's own device.
    // "any issues should not be roughly patched or whackamoled, the core of the issue should be fixed archetecturally" (the owner,
    // 2026-11-15): the shared game's middle rebuilt: checked views, one order for every change, and the session saved with the game.
    // 2026-11-18, "is multiplayer ready now?": the rest of the redesign map (multiplayer-map/REMAINING.md) closed, which made this a
    // major update of its own look (themes/SharedWorlds.jsx).
    id: "2026-11-shared-game-replies",
    kind: "major",
    date: "2026-11-18",
    channel: "beta",
    banners: [
      {
        theme: "sharedWorlds",
        scene: "table",
        title: "Shared Worlds",
        subtitle: "One world, every player in it",
        lead: "Shared games are rebuilt so that everyone plays in the same world, each with their own country, their own secrets and their own say.",
        sections: [
          {
            heading: "Your seat",
            icon: "people",
            items: [
              "A shared game remembers who plays which country: share it again days later and every player gets their own country back.",
              "Your country stays yours while you are away: after the minutes the lobby states, the AI plays it until you return.",
              "Once the game has started, changing country needs the host's say. A player whose country is gone takes a free one or watches.",
              "A player the host releases cannot take that country back, and their queued orders, goal, advice, letters and open offers go with them.",
            ],
          },
          {
            heading: "Rounds",
            icon: "star",
            items: [
              "The round bar shows today's date and the day the round lands, and the Timeline panel shows the round.",
              "After a round the map shows its events one at a time as you read them, as a single-player skip does.",
              "Orders sent while a round is played count for the next one. An order left unanswered is marked overdue and no longer counts against the round.",
              "A round that fails waits for the host, who can try it again or cancel one that hangs. Nothing is ever made up.",
            ],
          },
          {
            heading: "One map on every screen",
            icon: "map",
            items: [
              "Every screen draws the host's map, its seas and projection included, and a copy of the scenario that differs is caught when you join.",
              "The host's settings, difficulty and the language the world is written in apply to every player, and the lobby says what decides each round.",
              "Joining no longer adds a copy of the game to your library, and your library stays as it was while the game is open.",
              "Players on the website and the Android app can join a game hosted on the desktop app again.",
            ],
          },
        ],
      },
      {
        theme: "sharedWorlds",
        scene: "ledger",
        title: "Who Pays",
        subtitle: "No key ever leaves your device",
        lead: "The host decides whose AI does what, and the lobby says plainly what each choice means for every player.",
        sections: [
          {
            heading: "Answers",
            icon: "book",
            items: [
              "The host chooses whose AI answers messages to countries the AI plays, the host's or each player's own, and how many a round the host's answers.",
              "With each player's own AI, the host sets how many messages a round its AI answers for governments that can act, such as one at war with you.",
              "A country's figures, parties and military ratings are written once for everyone, and cannot be rebuilt from scratch.",
              "No API key is ever sent to the host or to anyone else.",
            ],
          },
          {
            heading: "Taking turns",
            icon: "gear",
            items: [
              "The host can let players take turns to pay for each round's AI request, each on their own AI.",
              "The lobby warns that the paying player's device sees that round's whole request, every player's orders and secrets included, and could change what happens in it.",
              "If the paying player's AI fails or they leave, the round waits: the host can try again or pay for it.",
              "A player whose device has no AI that can pay is passed over, and each player's own AI settings decide what their turn spends.",
            ],
          },
          {
            heading: "Game Master",
            icon: "eye",
            items: [
              "The host can allow the Game Master in a shared game, and every player sees that it is on.",
              "Everyone is told of each change it makes, and can read the list of its changes.",
            ],
          },
        ],
      },
      {
        theme: "sharedWorlds",
        scene: "secrets",
        title: "Yours Alone",
        subtitle: "What you plan stays yours",
        lead: "What a player plans, writes and learns is their own until the world sees it happen.",
        sections: [
          {
            heading: "Orders",
            icon: "eye",
            items: [
              "What another player has only ordered stays theirs until the round is played: forces being raised, convoys, lines being fortified and a fleet's new orders.",
              "What already stands on the map is seen by everyone.",
              "Your Projects board changes only through your own panel and advisor, and your projects act on your own country, never on another player's.",
            ],
          },
          {
            heading: "Counsel",
            icon: "book",
            items: [
              "Your advisor remembers your talks, after a new invite code too.",
              "Your advisor's three suggested orders for each round are under Suggested Actions, and your standing goal guides your own government.",
              "Papers that reach your government arrive in your own correspondence, and your advisor flags each one.",
            ],
          },
          {
            heading: "Spies",
            icon: "eye",
            items: [
              "Every player's agents report, steal documents and run operations for their own service, and what they bring back is theirs alone.",
              "Each time skip knows every player's spies, and who spies on each player.",
              "Another player's spies never stall your projects, and nothing on your board gives their agents away.",
            ],
          },
        ],
      },
      {
        theme: "sharedWorlds",
        scene: "envoys",
        title: "Between Players",
        subtitle: "Peace, treaties and votes",
        lead: "Players make peace, sign treaties and vote together, and the world's governments write to every one of them.",
        sections: [
          {
            heading: "Peace and treaties",
            icon: "flag",
            items: [
              "Offer peace to another player in your chat with them: each country makes its own peace, and the war goes on for the rest.",
              "Two players can sign a treaty there, and it holds like any treaty in the world.",
              "Terms between two players are theirs alone until accepted, and a peace or treaty made between rounds is shown to everyone with the borders it moved.",
            ],
          },
          {
            heading: "Letters",
            icon: "book",
            items: [
              "Every player gets letters from other governments, and an ally's call for help reaches the player it calls on.",
              "Writing to a player who is away tells you so; once the AI plays their country, its government answers.",
              "Retry on an unanswered message asks for the answer again without sending your message twice.",
              "Renaming a conversation, adding a country to it or closing it applies for everyone in it.",
            ],
          },
          {
            heading: "Votes and institutions",
            icon: "people",
            items: [
              "Call a vote in a group conversation and its governments vote in it; each country votes once, for itself.",
              "In institutions every player casts their own vote, and the AI never votes for another player.",
              "An invitation to an institution reaches the player it is for, in a conversation of its own with an Accept button.",
            ],
          },
          {
            heading: "Rostra and demands",
            icon: "note",
            items: [
              "The host sets how many Rostra posts each player may make a round.",
              "Demands between an overlord and its puppet are made and answered from their cards.",
            ],
          },
        ],
      },
      {
        theme: "sharedWorlds",
        scene: "fronts",
        title: "Fair Fronts",
        subtitle: "One war, fought by the same rules",
        lead: "Wars between players are fought on the same map, by the same rules, with every refusal explained.",
        sections: [
          {
            heading: "Forces",
            icon: "swords",
            items: [
              "Two players fighting on one front can both order air strikes there without replacing each other's.",
              "You raise formations on your own land or the sea off it, and the limit of 15 counts only those you raised yourself.",
              "Releasing a colony or a puppet from your own land no longer moves you onto it: you keep your country and its army.",
              "When your people found a new country and the old one ends, your armies and air strikes go with you, and so do the structures on your new land.",
            ],
          },
          {
            heading: "Fair play",
            icon: "chess",
            items: [
              "Difficulty weighs each player against the countries the AI plays, and never favours one player over another.",
              "The host refuses an order for anything its game has switched off, and says why beside it. Its other words to you stay listed under Players.",
              "A structure can be moved only onto its own country's land or the sea off it.",
              "The military ranking and each country's Military card fill in during shared games.",
            ],
          },
        ],
        button: "Into the shared world",
      },
    ],
  },
  {
    // "readd the background ai for refreshing the stats where you could set how often it runs" and "there should be
    // an off choise in the thing where you pick how often it refreshes" (the owner, 2026-11-18): removed on
    // 2026-11-09 with the Background AI switch (bb37bd1e6); back with no setting of its own: "JUST IN THE ADVANCED
    // STATS MENU YOU CAN CHOOSE WHAT INTERVAL IT CHECKS AT AND YOU CAN SET THE INTERVAL TO OFF. BY DEFAULT ITS 6 MONTHS".
    // (Its card keeps the words it shipped with; the card above says how it is now.)
    id: "2026-11-stats-refresh",
    kind: "minor",
    date: "2026-11-18",
    channel: "beta",
    banners: [
      {
        title: "Stat sheets that keep up",
        items: [
          "Settings, AI requests, can keep countries' stat sheets up to date for you: pick Off, after every time skip, or every 2, 3, 5 or 10.",
          "After a time skip has finished, one background request brings up to date the sheets its news has changed, your own country's first, for up to 6 countries.",
          "It costs about one request every so many time skips, and stops at the day's cap of requests nobody pressed a button for. Off is the default.",
          "In a shared game it runs only on the host, while the host's AI answers for every player.",
        ],
      },
    ],
  },
  {
    // The review of everything (2026-11-18) found these in the game's own code while fixing shared games: planted
    // intelligence ran as another country's real work, a doubt stalled real work for good, an accepted invitation
    // never admitted the player, a structure moved across the date line went nowhere.
    id: "2026-11-intelligence-and-fixes",
    kind: "minor",
    date: "2026-11-18",
    channel: "beta",
    banners: [
      {
        title: "Intelligence you can trust",
        items: [
          "A programme you hear of through an agent who was turned against you is only what your service believes: it never becomes real.",
          "Doubtful intelligence now settles: once a new agent of yours reports from that country, the entry is marked Confirmed or Fabricated.",
          "Another country's real programme is no longer stopped because your service doubted the news, and an operation your agent reported shows on the battlefield.",
          "When you accept an invitation to join an institution, you become a member as soon as its members vote you in.",
          "Another country's project can no longer take your regions, and moving a building across the date line now works.",
        ],
      },
    ],
  },
  {
    // A Beta maintenance release for legacy Projects and their saved state.
    // A recovery operation always creates a separate game: old work is never
    // silently dropped just to fit the board, and in-play work can be shelved
    // only with the save owner's explicit choice.
    id: "2026-11-projects-recovery-safeguards",
    kind: "minor",
    date: "2026-11-17",
    channel: "beta",
    banners: [{
      title: "Projects, Safely Preserved",
      items: [
        "Recover older campaigns with oversized Projects boards from the Games library, without overwriting your original save.",
        "Choose which projects to shelve. Their complete records are kept, and you can restore or swap them later.",
        "Projects from older saves keep stable identities, and shared campaigns no longer mistake two projects with the same name.",
        "Project budgets now distinguish planned costs from payments, while historical scenarios can use time and effort instead of GDP.",
      ],
    }],
  },
  {
    // "the diplomatic map is shit, redesign it and make it have full integration with the political world", then "only on
    // alpha for now and ... be a major update" (the owner, 2026-11-15): four views (runtime/diplomaticViews.js), a legend
    // that counts what is shown (GameUI/DiplomaticLegend.jsx), lines from the focus country's capital, kept for each game.
    // On beta too since "commit to beta" (the owner, 2026-11-16).
    id: "2026-11-diplomatic-atlas",
    kind: "major",
    date: "2026-11-16",
    channel: "beta",
    banners: [
      {
        theme: "diplomaticAtlas",
        scene: "relations",
        title: "The Diplomatic Map, Redrawn",
        subtitle: "The whole political world on one map",
        lead: "The Diplomatic map now has four views: Relations, Wars, Blocs and Government. Each shows the whole world, with a legend that counts what is on the map.",
        sections: [
          {
            heading: "Relations",
            icon: "people",
            items: [
              "Every country is coloured by its standing with the focus country: war, ceasefire, alliance, guarantee, non-aggression, peace, military access, trade, or how warm relations are.",
              "Click any country to see the world from its side. Its card still opens as before, and Back to my country returns the focus to you.",
              "Countries with no relations on record look different from neutral ones, and puppets and overlords have colours of their own.",
            ],
          },
          {
            heading: "Lines and borders",
            icon: "map",
            items: [
              "Thin lines run from the focus country's capital to its allies, and dashed red ones to its enemies.",
              "Borders where enemies meet are lit, and hovering over a country tells you its tie to the focus in one short line.",
            ],
          },
        ],
      },
      {
        theme: "diplomaticAtlas",
        scene: "wars",
        title: "Every War, Every Bloc",
        subtitle: "Who fights whom, and who stands together",
        sections: [
          {
            heading: "Wars",
            icon: "swords",
            items: [
              "Every war in the world at once, each side in its own colour, with all the countries on a side shown together.",
              "Ceasefires are hatched, the borders where the sides meet are lit, and clicking a war in the legend picks it out.",
            ],
          },
          {
            heading: "Blocs and institutions",
            icon: "flag",
            items: [
              "Pick an institution, such as NATO, the EU or the UN, to see its members tinted and outlined as one area.",
              "Candidates, observers and suspended members each look different, and the view opens on the largest institution you belong to.",
            ],
          },
        ],
      },
      {
        theme: "diplomaticAtlas",
        scene: "government",
        title: "Governments and Spheres",
        subtitle: "How the world is ruled",
        sections: [
          {
            heading: "Government",
            icon: "book",
            items: [
              "Colour the world by regime, by how power is represented, by the ruling party's ideology, or by power tier.",
              "Puppets take a shade of their overlord's colour, hatched, and occupied land is hatched too.",
            ],
          },
          {
            heading: "A clearer legend",
            icon: "eye",
            items: [
              "The legend lists only what is on the map, with how many countries are in each entry. Click an entry to pick those countries out.",
              "The colours are stronger, easier to tell apart for colour-blind players, and no longer look like empty land. Each game remembers how you left the map.",
            ],
          },
        ],
        button: "To the map",
      },
    ],
  },
  {
    // "lets rework projects entirely… right now they dont actually effect the world actively and dont progress normally. it seems like
    // they just sit doing nothing" (the owner, 2026-11-15): the projects engine (runtime/projectEngine.js) runs every project's clock;
    // a project costs money a month, changes the world when done, can be started from the Projects tab, and other countries run their own.
    // Alpha first (the coordinator, 2026-11-15), then on beta since "commit to beta" (the owner, 2026-11-16).
    id: "2026-11-projects-that-build",
    kind: "major",
    date: "2026-11-16",
    channel: "beta",
    banners: [
      {
        theme: "projects",
        scene: "works",
        title: "Projects That Build",
        subtitle: "The work goes on while you play",
        lead: "Projects no longer wait for the story to remember them. Every day your budget pays for them, the work moves forward, and when one is finished it changes your country.",
        sections: [
          {
            heading: "Real progress",
            icon: "gear",
            items: [
              "Every project now advances day by day, at the pace its plan, its funding and your country's economy and stability allow.",
              "Checkpoints are reached on real dates, and the Projects tab shows when each project should be done.",
              "Each time skip is told what your projects will reach in it, so the story tells it as it happens.",
            ],
          },
          {
            heading: "Money matters",
            icon: "star",
            items: [
              "Each project costs a sum every month from your country's project budget, a share of its economy.",
              "Fund each one Off, Low, Normal or High: more money buys more speed. When the budget runs short, the best funded are paid first.",
              "A project left without money for a month stalls, and starts again by itself once there is money for it.",
            ],
          },
          {
            heading: "It changes the world",
            icon: "map",
            items: [
              "A finished project changes your country: its figures, its relations, new structures on the map, new unit types, even territory.",
              "Every effect has a limit, so no single project transforms a country overnight.",
              "Programmes that run on, like a standing patrol, give something back every month they are paid for.",
            ],
          },
        ],
      },
      {
        theme: "projects",
        scene: "plans",
        title: "Plan Your Own",
        subtitle: "Name it, plan it, start it",
        lead: "You can start projects yourself now, from the Projects tab in the Actions panel.",
        sections: [
          {
            heading: "New project",
            icon: "book",
            items: [
              "Write a name and what it is for, then press Plan it: one AI request drafts how long it takes, what it costs, its checkpoints and what it will do.",
              "Read the plan, then start it or discard it.",
              "Your advisor can still open projects for you once you decide on one.",
            ],
          },
          {
            heading: "Other countries",
            icon: "eye",
            items: [
              "Countries the AI plays now run projects of their own on the same rules, and the world's events tell how they go.",
              "Known projects abroad lists the ones your services know of; secret ones stay hidden until an agent finds them.",
            ],
          },
          {
            heading: "Setbacks and breakthroughs",
            icon: "swords",
            items: [
              "Strikes, sabotage, fires and windfalls can set a project back or bring it on, always for a reason an event tells.",
              "Projects from older saves carry on from where they stood, at no cost.",
            ],
          },
        ],
        button: "To the drafting table",
      },
    ],
  },
  {
    id: "2026-11-diplomatic-correspondence-refresh",
    kind: "minor",
    date: "2026-11-16",
    channel: "beta",
    banners: [
      {
        title: "A better diplomatic inbox",
        items: [
          "Recent diplomatic conversations now follow actual message activity, including new replies on the same game day, and retain their order after loading a save.",
          "Contacts can be searched by government or subject; on a wide screen the inbox stays alongside the open conversation.",
          "New letters do not move the list while you are reading older correspondence. Return to latest when you choose.",
          "Diplomatic messages and the composer now follow your interface theme instead of using a fixed bright-blue treatment.",
        ],
      },
    ],
  },
  {
    id: "2026-11-national-stats-improvements",
    kind: "minor",
    date: "2026-11-16",
    channel: "beta",
    banners: [
      {
        title: "More reliable national statistics",
        items: [
          "GDP per capita now consistently uses whole-polity GDP divided by the full population, with the core/integrated figure labeled separately.",
          "AI-generated events can no longer change GDP by supplying only a GDP-per-capita number; legacy sheets with both GDP and population also recalculate the ratio.",
          "GDP advances across time skips using each country's saved annual growth rate, without extra AI requests.",
          "Population advances only when an explicit demographic trend is recorded; legal territorial transfers pause stale national ledgers until reassessed.",
          "Refresh no longer calls AI solely because the date changed; Rebuild baseline remains available for a fresh assessment.",
        ],
      },
    ],
  },
  {
    // Issue #1000's save, again: in 1947 the German Reich, surrendered and dissolved in the story in 1945, was still a
    // great power on the map, and its weariness was told as if it still fought. A war's end now records who lost
    // (runtime/warEndings.js): occupations follow from it and a state dissolved in defeat leaves the map
    // (gameState.js dissolvePolity); weariness at peace is told as recovery (Game/AI/peacePrompt.js).
    id: "2026-11-wars-end-with-an-outcome",
    kind: "minor",
    date: "2026-11-15",
    channel: "beta",
    banners: [
      {
        title: "Wars end with an outcome",
        items: [
          "When a war has ended, the next time skip now says who lost it. Land a defeated occupier still holds goes back to its owner, and a state whose government was dissolved in defeat leaves the map: its land is divided among the powers that took it, and its armies go with it.",
          "A country still weary from a war that is over is now told as recovering, not as still fighting.",
        ],
      },
    ],
  },
  {
    // Advisor replies that promise a draft Action but omit the machine block
    // now receive a bounded semantic/format check, retaining native review.
    id: "2026-11-advisor-action-completeness",
    kind: "minor",
    date: "2026-11-15",
    channel: "beta",
    banners: [
      {
        title: "Clearer reviews for Advisors and Political World",
        items: [
          "Advisors now check for promised Action proposals accidentally missing from a reply and try to restore the review card.",
          "Actions still require Proceed. If recovery fails, the reply reports the problem rather than claiming the order is ready.",
          "Political World suggestions now summarize named changes rather than displaying internal paths and raw record JSON.",
          "Political World generation now asks for short, historically grounded ideology labels instead of long party biographies or manifestos.",
          "Advanced generation can target Standard, Rich or Full political detail for every active polity, including non-sovereign polities.",
        ],
      },
    ],
  },
  {
    // Individual Advisor group turns retain exclusive silent-pass validation;
    // a bounded format-only recovery prevents a stray memory suffix from
    // aborting an otherwise completed multi-minister conversation.
    id: "2026-11-advisor-group-silent-repair",
    kind: "minor",
    date: "2026-11-14",
    channel: "beta",
    banners: [
      {
        title: "Advisor group replies recover from invalid silence",
        items: [
          "Group chats can recover when a silent advisor adds private memory by mistake, without asking the other advisors to speak again.",
          "A silent advisor's private memory is never shown or saved; invalid replies still have to pass validation before joining the meeting.",
        ],
      },
    ],
  },
  {
    // Keep scenario-authored Day-One figures canonical. Harden native stats
    // decoding and require calibration only when an audit actually needs it.
    id: "2026-11-country-stats-reliability",
    kind: "minor",
    date: "2026-11-14",
    channel: "beta",
    banners: [
      {
        title: "More reliable country stats",
        items: [
          "Your scenario's starting country figures stay intact when you first open Stats.",
          "Stats generation handles regional figures from more AI models without losing valid rows.",
          "Rebuilding country stats still checks the country's territory and requires economic evidence.",
          "Game Master corrections no longer put standard economy values into custom stats, preventing a Stats refresh validation error.",
        ],
      },
    ],
  },
  {
    // "there should be absolutely no keywording done in this game anywhere its super unreliable ... and no whackamoleing issues. fix the core issue don't just patch it"
    // (the owner, 2026-11-13): every word list, English synonym table and a-z fold that judged meaning, replaced by the AI's structured answers, the game's own records and exact names.
    id: "2026-11-every-language-alike",
    kind: "minor",
    date: "2026-11-13",
    channel: "beta",
    banners: [
      {
        title: "Every language plays alike",
        items: [
          "The game no longer looks for English words to decide what happens. It reads what the AI records and the names on your map, so a game in any language plays like one in English.",
          "Land, armies and buildings move only by places written with their exact map names. A name the map doesn't have is left out and noted, never guessed, and never costs another AI request.",
          "Peace terms, treaties and puppet states use the game's own record form, so a peace made in French or Chinese changes the map just as one made in English.",
          "Countries, parties, leaders, wars and agents named in any alphabet are told apart, each country is drawn in a colour of its own, and renaming one written in Cyrillic or Chinese moves its regions with it.",
          "History, storylines, scripted events, Rostra posts and the Advisor's letters and searches written in Chinese, Japanese or Thai now work like any other.",
          "Scenario authors: a region type is water only when its Water switch is on, your own structure kinds and seasons are drawn as you pick them, and populations are typed in digits.",
        ],
      },
    ],
  },
  {
    // "add custom units types that have their own custom stats for scenarios so like a dragon troop that is an air troop and super strong and very tough"
    // (the owner, 2026-11-13): a scenario's own unit types (runtime/unitTypes.js), set in the scenario editor under Wars.
    id: "2026-11-custom-unit-types",
    kind: "minor",
    date: "2026-11-13",
    channel: "beta",
    banners: [
      {
        title: "Unit types of your own",
        items: [
          "Scenario authors can create their own unit types under Wars in the scenario editor's Features tab, each with a name, an icon and a kind.",
          "Set how hard each type hits, how much it can take and how fast it moves: a dragon can be an air unit five times as strong.",
          "Units of these types fight by their own figures in the air, on land and at sea, and only the countries you choose can raise them.",
        ],
      },
    ],
  },
  {
    // The owner's three follow-ups to the war foundations (2026-11-13): "Battlefields that seat a whole coalition", "Pin every ledger to its events before sorting",
    // "Remove the last word-list gates near the war system" (an annexation or capture told in words alone no longer moves the map).
    id: "2026-11-whole-coalitions",
    kind: "minor",
    date: "2026-11-13",
    channel: "beta",
    banners: [
      {
        title: "Whole coalitions, steadier records",
        items: [
          "Every member of a coalition now fights on its battlefields with troops of its own: a battlefield used to seat eight a side.",
          "Treaties, puppet changes, battlefield orders and storylines stay on the event the AI wrote them for, even when it lists a period's events out of date order.",
          "The map changes only by the region changes an event records, in every language: a capture or annexation told in words alone no longer moves it.",
          "War news such as rationing, patrols and artillery fire is no longer hidden or thrown out over its English wording, and a country can ration in the same turn its war begins.",
        ],
      },
    ],
  },
  {
    // "the entire war foundational archetecture is pretty weak ... we need to redesign the foundations and do a canonical war system rework" (the owner, 2026-11-13):
    // one war record for everything (runtime/warRecord.js), ids never reused, whole coalitions, nothing live cut, one settlement per skip and no retries.
    id: "2026-11-sturdier-wars",
    kind: "minor",
    date: "2026-11-13",
    channel: "beta",
    banners: [
      {
        title: "Sturdier wars",
        items: [
          "A war that ends and flares up again is now a new war, so the first keeps its history, treaty and reparations.",
          "Every member of a coalition counts, however large it is: a front opens wherever any of them borders the enemy.",
          "Ongoing wars, open peace offers, unanswered calls to arms and unpaid reparations are never dropped from the record.",
          "A time skip no longer asks the AI again over a war record that does not fit: it is fixed or left out, and the next turn is told.",
          "A pre-game history is no longer thrown away over one war, and a war already being fought is never set up twice.",
        ],
      },
    ],
  },
  {
    // Political World / Pre-history player-facing editor refresh. Keep the
    // delivery date aligned with the eventual Beta build before publishing.
    id: "2026-11-political-world-prehistory",
    kind: "minor",
    date: "2026-11-13",
    channel: "beta",
    banners: [
      {
        title: "Political World and starting history",
        items: [
          "Small parties now stay individually visible in the Political World party list, even when the chart groups them together.",
          "Parties now use freeform Ideology and Political position fields in the Scenario Editor and Country Editor.",
          "Generated political parties can use more flexible ideology and political-position descriptions.",
          "Create and edit starting relationships, agreements and ongoing storylines without generating pre-game history.",
          "Set relationship scores, treaty signatories, guarantees and access rights, and storyline participants, pressure and status.",
          "Existing treaties generated with Political World can now be edited or removed from your scenario's starting history.",
        ],
      },
    ],
  },
  {
    // "make it not play the war music whenever the war room is availible, because if you have deployed troops but no conflicts there should be no war music" (the owner, 2026-11-13):
    // the war room open on troops built up in peace played the battle music.
    id: "2026-11-war-music-only-in-war",
    kind: "minor",
    date: "2026-11-13",
    channel: "beta",
    banners: [
      {
        title: "War music only in war",
        items: [
          "Opening the War Room on troops gathered at a border in peacetime no longer plays the war music; it plays only while your country is in a conflict.",
        ],
      },
    ],
  },
  {
    // "make sure to follow all the signpath requirements for oss stuff" (the owner, 2026-11-12): SignPath Foundation requires the installer to show the privacy policy
    // and offer to switch off what the app sends on its own; the stable Windows app's files now carry its name and version for signing.
    id: "2026-11-installer-privacy-page",
    kind: "minor",
    date: "2026-11-12",
    channel: "beta",
    banners: [
      {
        title: "Privacy choices in the Windows installer",
        items: [
          "The Windows installer now has a privacy page: it says what the game contacts on its own, links the privacy policy, and lets you switch off update checks, the install count and Discord's link to the game.",
        ],
      },
    ],
  },
  {
    // Combined Beta release batch: PR #1016 (Advisor/Interactive Events/custom Stats/war integrity)
    // and the A4 Country Editor/GM capability + GDP display-currency changes.
    // Publish only in a Beta build containing both scopes. The date is the
    // player's release date; once shipped, never reuse or rename this id.
    id: "2026-11-advisor-country-tools",
    kind: "minor",
    date: "2026-11-12",
    channel: "beta",
    banners: [
      {
        title: "Steadier advisers and country tools",
        items: [
          "Advisers keep earlier conversations intact, and new Action proposals still need your review instead of changing orders already completed.",
          "Interactive Events now show the ending of the scene you played, even when other events occur during the same time skip.",
          "Scenario-defined national Stats can be edited without a territorial baseline, while unset values remain unset.",
          "Country Editor and Game Master can correct intelligence, military capability, war weariness and resources without overriding calculated Military Power.",
          "Choose GDP display currency in scenarios, new games or Settings: dollars, euros, pounds, rubles, rupees or yuan.",
          "Invalid battle records are rejected instead of being silently accepted as the result of a war.",
        ],
      },
    ],
  },
  {
    // "make the default currency in stats be dollars" (the owner, 2026-11-11): GDP was kept and shown in 2026 euros.
    id: "2026-11-stats-in-dollars",
    kind: "minor",
    date: "2026-11-11",
    channel: "beta",
    banners: [
      {
        title: "Stats in dollars",
        items: [
          "GDP and GDP per person are now counted and shown in 2026 US dollars instead of euros. Figures in games already under way keep their numbers.",
        ],
      },
    ],
  },
  {
    // "features disabled in scenarios and stuff should not have the stuff about them in the system prompts" (the owner, 2026-11-11):
    // espionage's fields and intelligence rating, and air or naval units, were still offered with those features off.
    id: "2026-11-features-off-left-out",
    kind: "minor",
    date: "2026-11-11",
    channel: "beta",
    banners: [
      {
        title: "Switched-off features left out",
        items: [
          "The AI is no longer told about what a scenario switched off: no spies or intelligence rating without espionage, and no aircraft or fleets without air units or navies.",
        ],
      },
    ],
  },
  {
    // "why doesnt it show the stuff anymore in cheats then" (the owner, 2026-11-10): a save's history from before the tiers was replaced whole by
    // a stub of eras the first tiered fold wrote unasked (runtime/historyTiers.js eraWordCount counted it as 0 words).
    id: "2026-11-older-history-kept",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "Older history kept",
        items: [
          "A campaign's history written before it was kept year by year is no longer lost the first time a time skip folds it.",
          "Cheats → History Document shows the whole history again, with the standing facts the AI is always shown.",
        ],
      },
    ],
  },
  {
    // A scenario author, 2026-11-10 (a 1946 save, Chinese Civil War, 3-month skips): "a significant portion of the CCPs
    // army disappears and the land falls into Republic of China control". The front engine fed a body of ground only
    // through the one piece of home ground it held most of; the Communists' southern body held all of Jiangsu, their
    // own, and one cell more of Henan, which their northern body holds most of, so it was read as cut off and gave up
    // whole ten days later. runtime/fronts/supply.js suppliedBodies, constants.js SUPPLY_PIECE_SHARE.
    id: "2026-11-armies-on-their-own-land-stay-supplied",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "Armies on their own land stay supplied",
        items: [
          "An army holding a province of its own country could be counted as encircled on a battlefield, and ten days later it vanished and all its ground went to the enemy. It is now supplied from that province, and only a truly encircled army surrenders.",
        ],
      },
    ],
  },
  {
    // "make it so the ai can very easily create a civil war and split a country in 2" (the owner, 2026-11-10):
    // AI/countrySplit.js; one regionControlOps entry with part, written out by splitCountryOps before the transfers are resolved.
    id: "2026-11-civil-wars-split-countries",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "Civil wars split countries",
        items: [
          "A time skip can split a country in two in a civil war: the breakaway state takes one side of it and the war begins.",
          "The government keeps its capital and still claims the land the breakaway holds.",
        ],
      },
    ],
  },
  {
    // A player, 2026-11-10: "when a movement ousted the Lebanese government nothing actually changed on map despite the events and AI
    // recognizing the new Republic". AI/gameplay.js JUMP_LEVERS polityChanges line; polityTransitions.js landlessFoundings.
    id: "2026-11-overthrown-governments-rename",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "Overthrown governments change the map",
        items: [
          "A government overthrown across a whole country now renames that country, instead of founding a new republic beside it with no land.",
          "A country founded with no land is pointed out to the next time skip, so it can give the country the land it rules.",
        ],
      },
    ],
  },
  {
    // Issue #1000 (a 1947 save): Germany had surrendered and its wars were ended, but 18 regions of Poland were still
    // under German control, so the map showed Poland German. Nothing ends an occupation when its war ends; the time skip
    // is now told which occupations outlive their war, and how that war ended, and its answer names who holds each
    // (Game/AI/standingContext.js occupationsAfterTheirWar, runtime/occupationSettlements.js).
    id: "2026-11-occupations-end-with-their-war",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "Occupations end with their war",
        items: [
          "Land a country still occupied after its war ended, such as Poland held by Germany after its surrender, is now settled by the next time skip: handed back, or kept by treaty or annexation.",
        ],
      },
    ],
  },
  {
    // A player's log (Android stable #30, 2026-11-10): "Failed to save advisor conversation" 13 times in a row, each
    // "Action receipts cannot be created by an Advisor conversation save." The panel held a receipt the saved reply no
    // longer had (put back by an Undo after the approval), and the guard refused every save. It now keeps only the saved
    // receipts and saves the rest (runtime/advisorThreads.js replaceAdvisorThread), and the panel takes each reply's
    // receipts from the file whenever it changes (withSavedActionReceipts), so an Undo no longer leaves one behind.
    id: "2026-11-advisor-keeps-saving",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "The Advisor keeps saving",
        items: [
          "After an Advisor action you approved was undone, the Advisor could stop saving your conversation, and its replies were lost when the game closed. They are saved again.",
        ],
      },
    ],
  },
  {
    // "make them more detailed and look good" (the owner, 2026-11-10, of Rostra's newspaper, scroll and tablet looks):
    // GameUI/rostraDress.jsx; textures are SVG noise, never a gradient.
    id: "2026-11-rostra-looks-detailed",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "Rostra's looks, in detail",
        items: [
          "The newspaper has a masthead and a lead story with a drop cap, printed on newsprint with a fold.",
          "The scroll is stained parchment, torn at the sides, between turned wooden rolls, with a wax seal.",
          "The stone tablet is chipped and cracked, with a laurel, names cut in capitals and grooved rules.",
        ],
      },
    ],
  },
  {
    // "make it so rostra can be themed as a phone, newspaper, scroll, and a stone tablet selected by the scenario designer in features"
    // (the owner, 2026-11-10): server/gameFeatures.js socialMedia setting "look"; GameUI/rostraLooks.js draws each.
    id: "2026-11-rostra-looks",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "Rostra in four looks",
        items: [
          "A scenario's author can draw Rostra as a phone, a newspaper, a scroll or a stone tablet, in Features under Social media.",
        ],
      },
    ],
  },
  {
    // "remove the reccomended thing from command code on the popup when you start a game and dont have a configured key"
    // (the owner, 2026-11-10): GameUI/apiSetupPrompt.jsx ChoiceCard has no recommended badge or highlight.
    id: "2026-11-setup-choices-alike",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "The AI setup shows its three choices alike",
        items: [
          "Command Code is no longer marked as recommended in the AI setup that opens when you start a game without a key.",
        ],
      },
    ],
  },
  {
    // "make it be 7 days" (the owner, 2026-11-10): runtime/fronts/constants.js STAFF_STORY_ORDER_DAYS 45 -> 7; and the air line
    // says when the sky is held by fewer but stronger wings (fronts/brief.js skyStrongerNote, air.js skyHeld counts only wings with strength).
    id: "2026-11-commanders-change-course",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "Commanders change course sooner",
        items: [
          "A country nobody plays keeps an order the story gave its front for a week, then its own commanders may change course.",
          "A side that holds the sky with fewer wings than the other is told as holding it with fewer but stronger ones, and worn-out wings are no longer counted.",
        ],
      },
    ],
  },
  {
    // "why does fighting the war take 60 seconds ... the whole thing about fighting in brest never happened"; "now ive
    // captured berlin and the game is still talking about things that happened historically"; "make it so the war
    // engine makes other countries reinforce more" (a player, 2026-11-10). runtime/fronts/brief.js lineGeography,
    // AI/frontTurn.js frontPlaceTold, frontReportEvents and checkContests, runtime/fronts/engine.js staffCallUp,
    // runtime/fronts/climate.js yearOf, AI/frontPrethink.js prethinkLengths.
    id: "2026-11-fronts-and-story-agree",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "The war and its story agree",
        items: [
          "The story is told where each front runs and who holds whose land, so a war that has turned against history is told where it is really fought.",
          "A captured city appears on the map with the event that reports it. Where no event names it, the war reports it itself.",
          "A region far behind the front line is no longer left contested, and a side can only contest ground it can reach.",
          "Countries nobody plays call up fresh troops when their line is thin or they lose ground, and most of all when their capital is at stake. A country that has lost its capital fights to take it back.",
          "Long skips fight their war faster, and while you read, the next period is worked out for the longer skips too.",
        ],
      },
    ],
  },
  {
    // "readd the idle diplomacy setting so you can disable it (no more limiting it tho, it should be unlimited if its
    // enabled)" (the owner, 2026-11-09): MAP_SETTING_KEYS.idleDiplomacy in Settings → AI → AI requests, and
    // requestBudget.js UNCAPPED_BACKGROUND_TASKS keeps idle diplomacy out of the background daily cap.
    id: "2026-11-idle-diplomacy-switch",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "Turn off countries writing to you",
        items: [
          "Settings → AI → AI requests has a new switch, Countries write to me between time skips. Turn it off and no country writes to you between time skips unless you write first.",
          "While it is on, countries writing to you no longer count toward the 30 background requests a day, and are no longer stopped by them.",
        ],
      },
    ],
  },
  {
    // A world event filed "Not recorded: the game could not tell it was your government's order" (a player, 2026-11):
    // nativeWorldIntegrity.js reads whose choice an event is from its actors, records and operations, never its words.
    // Scripted events: worldDirection.js applyTerritoryTempo, AI/scriptedEventImpacts.js (the fallback's impacts), and
    // a refused dissolution in the receipt (receiptPlayerNotes.js dissolutionRefusedNote).
    id: "2026-11-world-events-and-scripted-beats",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "World events stay, scripted events take effect",
        items: [
          "A world event that mentions your country is no longer thrown out as a decision of your government's. Only an event that has your country act is checked against your orders.",
          "A scripted event's map changes happen in full, even in a scenario that limits how fast the map may change.",
          "When a time skip falls back to stand-in events, a scripted event still makes the changes its author attached.",
          "When a country cannot be dissolved because its land was given to no one, the time skip's notes say so.",
        ],
      },
    ],
  },
  {
    // "why does it write all the events now before giving them to you instead of each event appearing as its written" (the owner,
    // 2026-11-10): AI/geminiAnswer.js asks a Gemini skip's lookups first and its answer as streamed text.
    id: "2026-11-gemini-live-events",
    kind: "minor",
    date: "2026-11-10",
    channel: "beta",
    banners: [
      {
        title: "Events appear as they are written again",
        items: [
          "On Gemini with lookup functions on, a time skip's events appear one by one as the AI writes them again, instead of all at once at the end.",
          "Those skips no longer waste a request on a first attempt Gemini refused.",
        ],
      },
    ],
  },
  {
    // "make it so in the scripted events there is a mini map thing so you can easily select regions for things instead
    // of needing to manually type out each one"; "upgrade the scripted events editor so there is an easy thing to add
    // Impacts yourself"; "make it so events can remove all claims on territory on a country" (the owner, 2026-11-09):
    // ScriptedRegionPicker.jsx, ScriptedImpactsEditor.jsx, server/scriptedImpacts.js, AI/scriptedEventImpacts.js.
    id: "2026-11-scripted-event-impacts",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Scripted events: pick regions and impacts on a map",
        items: [
          "Pick regions on a map of the scenario and their names go into a scripted event's text, spelled exactly as the map spells them.",
          "Add impacts to a scripted event or an outcome: regions changing hands, new countries, annexations, claims, occupations and new leaders. They happen on the map exactly as set when the event fires.",
          "An impact can remove every claim on a country's territory, or only one claimant's.",
        ],
      },
    ],
  },
  {
    // "it seems sometimes events to do with war aren't being represented on the map"; "Script Events ... seem to fail
    // transfer specifically named regions ... a polity isn't annexed or dismantled completely ... claims staying from
    // the dismantled polity" (players, 2026-11); "make it so events can remove all claims on territory on a country"
    // (the owner, 2026-11-09). regionMatch.js foldedRegionIndex, storyMarch.js, gameState.js dissolvedPolityLand,
    // claimsByCountry.js.
    id: "2026-11-map-changes-land",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "The map keeps up with the story",
        items: [
          "Regions named without their accents, like Chisinau for Chişinău, now change hands on the map.",
          "An army that takes one city can march on and take the next in the same turn.",
          "A country that is annexed and dismantled leaves nothing behind: its land, its troops and every claim it made.",
          "Events can clear every claim on a country's land at once, or one country's claims on it.",
        ],
      },
    ],
  },
  {
    // Francesco Inzerillo, PR #988 (ported to beta at the owner's word, 2026-11-09): a scenario's own statistics keep a
    // missing value missing (runtime/statIndexDefinitions.js readCustomStatNumber), never a zero.
    id: "2026-11-stats-missing-values",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [{
      title: "Missing statistics stay unknown",
      items: [
        "Unavailable values on a scenario's national sheet appear as a dash; recorded zeros remain visible.",
        "Historical charts leave gaps where observations are missing, and rankings include only recorded figures.",
        "Blank or invalid custom values no longer replace recorded figures with zero.",
      ],
    }],
  },
  {
    // "right now in modern day countries go by the kingdom of spain or the french republic, rename all these
    // countries by their more common names ... leave the us's name as it is tho"; "many countries are just gray for no
    // reason sometimes" (the owner, 2026-11-09): server/commonNames.js brings an older Modern Day world across once,
    // in both stores; ownerColors.js finds a country's colour under its other names.
    id: "2026-11-common-country-names",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Common country names in older Modern Day games",
        items: [
          "Older copies of Modern Day and the games started on them now call countries by their common names, like Spain and France.",
          "Countries no longer turn grey when the scenario's colour list does not name them.",
        ],
      },
    ],
  },
  {
    // "for themes, it themes the buttons themselfs but not the button tray. or the search button"; "it also doesnt
    // theme this" (the date bar) (the owner, 2026-11-09). The dock's tray, search, the date bar and the map-mode switch
    // read --oh-ui-glass-pill (chat.jsx Toolbar, search.jsx, time.jsx widgetSurface, MapModeSelector.jsx); the
    // Advisor's lines and highlights read --oh-ui-line/-hover/-active (advisorDossier.css).
    id: "2026-11-themes-reach-the-tray",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Themes reach the dock and the date",
        items: [
          "Your theme now colours the tray round the Chat, Actions and Rostra buttons, the search button, the date bar and the map-mode switch, not only the buttons on them.",
          "The Advisor's borders and highlighted rows follow your theme too.",
        ],
      },
    ],
  },
  {
    // "make it so you can minimize the standing goal and it is auto minimized when suggested actions are opened or
    // submitted actions are opened ... also make the actions tab resizable vertically" (the owner, 2026-11-09):
    // actions.jsx StandingGoal and PanelResizeHandle, actionsPanelLayout.js.
    id: "2026-11-actions-panel-room",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "More room in the Actions panel",
        items: [
          "The standing goal folds down to one line, and folds itself away when you open your suggested or submitted actions.",
          "Drag the top edge of the Actions panel to make it taller or shorter; double-click the edge for the usual height.",
          "The panel remembers both the next time you open it.",
        ],
      },
    ],
  },
  {
    // "make it so air transports work like train and boat except they can go over anywhere, but they can carry less
    // troops and there is a chance they can be intercepted (when over enemy territory but they can be deployed into
    // enemy territory) also make different transport types disableable in features and if a country has their
    // airforce or navy disabled by being set to zero they cant use those transports" (the owner, 2026-11-09).
    id: "2026-11-air-transport",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Troops by air",
        items: [
          "The War Room's Transport flies troops straight over land and sea to any place, into enemy land too, where they land and fight.",
          "An airlift carries fewer troops than rail or sea: 3 formations from 1936 and 6 from 1960, up to twice that with a strong air force.",
          "Over enemy ground the enemy's aircraft can intercept it, and part or all of the troops aboard are lost.",
          "Rail, sea and air transport each have their own switch under Wars in Features.",
          "A country whose navy is set to 0 cannot send troops by sea, and one whose air force is 0 cannot fly them.",
        ],
      },
    ],
  },
  {
    // "make the ai on medium mode be realistic about technological developments because a user was able to make mind
    // control nanobots in 2 months which makes no sense" (the owner, 2026-11-09): runtime/difficulty.js
    // DIFFICULTY_PRIORITY_COMMON, at every level.
    id: "2026-11-technology-at-its-real-pace",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Technology at its real pace",
        items: [
          "Inventions now take the science, industry, money and years of research they really would.",
          "An order to build something beyond your era's science gets early research, a long programme or a failure, not a working device within months.",
          "This holds at every difficulty: the level still decides how well a sound programme goes.",
        ],
      },
    ],
  },
  {
    // "only if the war is against the group. otherwise the group keeps its occupation", and "if someone is at war with
    // a group on territory they do not own, it should create another group there that takes the area from the group
    // without actually annexing the territory" (the owner, 2026-11-09): runtime/fronts/day.js settleRegions forceFor,
    // battle.js groupSideOf, runtime/groups.js `owner`. And a stray groupOps take naming a country no longer makes it a
    // group to the engine (AI/frontTurn.js runTurnFronts foundedGroups).
    id: "2026-11-group-occupation",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Wars across a group's ground",
        items: [
          "Ground inside a group's area is taken from the group only by a side at war with it: in any other war the group keeps its area there.",
          "A country at war with a group on another country's land takes that ground as a force of its own, a new group, and annexes nothing: the land stays that country's.",
          "That force's ground counts for its country in every war the country fights, so the battlefield against the group goes on across it.",
          "A time skip that named a country as if it were a group no longer turns that country's conquests into a group's area.",
        ],
      },
    ],
  },
  {
    // "make it so if there are multiple minor update annoucements, it merges them all into one changelog" (the owner,
    // 2026-11-09): several minor updates owed at one opening are one card (updateNotices.js noticePages).
    id: "2026-11-minor-changelog",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "One changelog for small updates",
        items: [
          "When you missed several small updates, they are now listed together on one card, newest first, instead of one card each.",
          "Major updates still open on their own pages first.",
        ],
      },
    ],
  },
  {
    // "why are all the agents that run after a time skip running now ... remove the stuff relating to those things
    // entirely" and "get rid of the background agent" (the owner, 2026-11-07). The Background AI switch went, with the
    // three requests after a skip: the Stats refresh of tracked countries, the event consolidator and the turn review.
    // What ran in the background stays, under a fixed cap ("dont remove idle diplomacy", "same with background spy
    // stuff", "also do the intelligence ratings, and stats and military figures written ahead of time").
    id: "2026-11-no-background-ai",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Nothing asked after a time skip",
        items: [
          "A time skip no longer makes requests after it: the automatic Stats refresh, the separate history summary and the after-skip checks are gone.",
          "Your campaign's history is still folded into its history document, inside the time skip itself.",
          "The Background AI switch is gone. What the game does while you are not pressing anything (countries writing to you, your agents' reports, first readings of a country) always runs, and stops at 30 requests a day, or sooner when less than a tenth of your day's requests is left.",
          "Historical tracking is gone from Stats: refresh a country's sheet from its own ↻ menu.",
        ],
      },
    ],
  },
  {
    // "in multiplayer you cant do diplomacy if you arent the host": a thread a player began from a country's panel,
    // the map, the advisor or the War Room was made up and saved on the player's own screen, where a shared game
    // saves nothing, and the host refused its first line ("You are not in that conversation"). The host had threads
    // of its own to fall back on; a guest had none. Such a thread now waits on the screen until its first line opens
    // it on the host (multiplayer/client/sharedThreads.js), and opens there once the host's view brings it back.
    id: "2026-11-shared-game-diplomacy",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Diplomacy for every player in shared games",
        items: [
          "In a shared game, a conversation you start from a country’s panel, the map, your advisor or the War Room now reaches the host, and the AI’s governments answer you in it. Players who were not hosting were told they were not in that conversation.",
          "Your first message opens the conversation, and it stays open on your screen for the answer.",
        ],
      },
    ],
  },
  {
    // The owner, 2026-11-09: "3d terrain and warfronts do not seem to work together, the war terrain is not 3d". A
    // battlefield's ground and the bare map put back under it are layers that draw themselves, which MapLibre does not
    // lay on the terrain as it does its fills: they were drawn at the sea's level, apart from the country round them.
    // The ground now draws into the terrain's own tiles (renderToTerrainTile, Map/frontGroundLayer.js); the bare map,
    // drawn where the ground cannot be, is lifted by the terrain's heights (Map/terrainDrape.js).
    id: "2026-11-battlefields-on-3d-terrain",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Battlefields on the 3D terrain",
        items: [
          "With 3D terrain on, a battlefield’s ground and its moving front now lie on the hills like the rest of the map, instead of sitting flat apart from it when you tilt the map.",
        ],
      },
    ],
  },
  {
    // "it looks like there are alot of issues involving wars with groups including issues with the dynamic borders and
    // duel occupied territory" (the owner), and a player at war with Türkiye who could deploy only in the west while
    // holding Syria (runtime/fronts/engine.js examineWar, landChanged, pairSideOf; runtime/fronts/warRoomOps.js
    // deployBattlefieldOf; AI/frontTurn.js planFrontMoments).
    id: "2026-11-fronts-on-every-border",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "A front on every border",
        items: [
          "A war fought along two borders far apart has a battlefield on each, including one the world had no room for until another war ended.",
          "Land handed over during a time skip opens its front in that same skip.",
          "A deployment line drawn over your war's other battlefield goes to that battlefield, and the War Room turns to it.",
          "A group's gains and losses move its front the day they happen, and a group that rises in a time skip takes ground as a group, never as a new country.",
          "A group in nobody's war no longer stops a war across the border it holds.",
        ],
      },
    ],
  },
  {
    // A player's report (2026-11-09): a war with the Netherlands went on six months after its peace, a bomber
    // squadron turned up on the equator, and a refitted carrier escort kept its old ships. The enemy may now take a
    // player's order of peace in the same skip, and a peace ends the war's twins (AI/warAndPeace.js); a lost place is
    // no lng 0, lat 0 (runtime/gameState.js finiteOrNull, runtime/unitMotion.js stepToward, AI/frontTurn.js
    // applyFrontUnitChanges); a strength op carries a refit's new composition (runtime/gameState.js normalizeUnitOp).
    id: "2026-11-peace-holds-fleets-refit",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Peace that holds, fleets that refit",
        items: [
          "When the enemy accepts your offer of peace in the same time skip that you made it, the war ends there and then, along with any second record of the same war.",
          "Aircraft and other forces whose destination was lost stay where they are instead of heading for the equator in the middle of the ocean, and no longer vanish from the map.",
          "A fleet refitted with new ships now lists its new ships when you click on it.",
        ],
      },
    ],
  },
  {
    // A player's 1973 save (2026-11-08): the fall of Saigon carried the Vietnam War's end and was refused as fighting
    // in a war already ended (AI/nativeWarLedger.js); the US player's own offer of peace was answered twice with the
    // war's end and both were refused (AI/playersWarsHold.js); the US withdrawal and the Khmer Rouge sieges were told as
    // history with no records (the war ledger's rules, AI/gameplay.js). And the owner's fallback log (2026-11-04): a
    // refused skip asked again was refused for want of a request (AI/requestBudget.js keepForRefusedSkip).
    id: "2026-11-wars-follow-the-story",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Wars end on the map when the story ends them",
        items: [
          "A war whose last battle ends it, such as a capital falling, now ends in the game too, instead of going on with its front still open.",
          "When you have offered peace and the other side ends the war in a time skip, your offer is accepted on its own terms instead of being thrown away.",
          "A country the story pulls out of a war now leaves it, so its troops stop fighting on the map, and events follow the game's own wars where they have parted from real history.",
          "A time skip the AI service refuses is asked again even when few requests are left for it, instead of ending in the stand-in events.",
        ],
      },
    ],
  },
  {
    // The owner, 2026-11-09: "the dont play music wind up when entering a game that is open is broken because if you
    // have an open game but then switch games it still doesnt do the wind up" (runtime/ambientMusic.js
    // reopensDrawnGame: only the game drawn last, and only when it is the one being opened; GameUI/main.jsx asks with
    // the game the library announced, gameLoadingScreen.jsx `opening`). A player, the same day: "in the Beta version,
    // every time I open a game, 'Translating to Arabic...' appears and never disappears" (runtime/translationModel.js:
    // every request to the worker ends, a dead worker is replaced, three minutes of silence give up; the worker answers
    // every load; translator.js: the pill only while the queue runs). Dated with the 2.5 release it is told in.
    id: "2026-11-music-and-translation-fixes",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Opening music and translation fixes",
        items: [
          "Opening another game than the one you had open plays the opening music’s build-up again: only going back into the game you left skips it.",
          "The “Translating to…” notice no longer stays on the screen for good when the translation model cannot start or stops answering: it goes once the translation is done or has given up, and says so when the model could not be loaded.",
        ],
      },
    ],
  },
  {
    // "lets find a way so people cant manually download scenarios from the workshop in github to inflate import counts"
    // (the owner, 2026-11-09). A post's first import on an install is reported to the import counter
    // (runtime/hubImportCount.js, tools/import-counter/worker.js): once per install, once a day per address, from the
    // game's own pages only. Downloads count nothing; what each post had is frozen as its starting number.
    id: "2026-11-imports-counted-in-game",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Import counts you can trust",
        items: [
          "A Community scenario's number of imports now counts the players who imported it in the game. Downloading its file from GitHub no longer adds to it.",
          "Every scenario keeps the number it had and counts on from there.",
          "The first time you import a scenario, the game tells our counter which one it was, and nothing that says who you are.",
        ],
      },
    ],
  },
  {
    // "bombing should be able to adjust the strike radius: smaller radii result in greater lethality, while larger
    // radii reduce the overall threat level" (the owner, 2026-11-09). runtime/fronts/airStrike.js strikeRadiusOf:
    // the bombs fall on a circle of the era's blast times the radius, each thing under them hit 1 / radius² as hard.
    // Then "make the bombing radius be a slider not buttons, and dont have it actually say how big it is, just the
    // visual circle" (the owner, 2026-11-09): a slider with no figure, the circle on the map the only measure of it.
    id: "2026-11-strike-radius",
    kind: "minor",
    date: "2026-11-09",
    channel: "beta",
    banners: [
      {
        title: "Set a bombing’s strike radius",
        items: [
          "Deploy Aircraft now has a slider for how wide a strike’s bombs fall.",
          "A tighter circle hits what is inside it much harder; a wider one reaches more, each a little less.",
          "No figure is given: the circle on the map grows and shrinks as you slide, and shows where the strike will fall and where it fell.",
        ],
      },
    ],
  },
  {
    // "make a major update annoucement for the whole ai optimization before I release it" (the owner, 2026-11-07).
    // It folds in the day's five minor notices, which had reached only the beta: time skips cost less (the prompt
    // budget, docs/prompt-budget.md: the cached opening, nothing sent twice, one-line digests, what the turn is about in
    // full, the history in tiers and its canon), related past events and older conversations kept on file
    // (AI/relatedEvents.js, AI/chatArchive.js), the AI setup's three choices (GameUI/apiSetupPrompt.jsx), My key has
    // no request limit (AI/requestBudget.js) and the limit on edited prompts (AI/promptGuidance.js). The savings: the
    // part of a skip a provider bills in full fell 39 to 54% on seven real saves, the whole request a median of 4%
    // (the free Gemini tier's request barely changed); the owner's words for it are "about half as much on providers
    // other than Gemini". The languages section recalls the 2026-11-06 work (Translate with my AI, scenario
    // languages, the 1,111-string sweep).
    id: "2026-11-ai-overhaul",
    kind: "major",
    date: "2026-11-07",
    channel: "beta",
    banners: [
      {
        theme: "aiOverhaul",
        scene: "skips",
        title: "Leaner Time Skips",
        subtitle: "Less to send, nothing forgotten",
        lead: "Time skips cost about half as much on providers other than Gemini (Claude, OpenAI, DeepSeek, Command Code and others), and long campaigns keep their history for good.",
        sections: [
          {
            heading: "Cheaper skips",
            icon: "gear",
            items: [
              "What never changes from skip to skip now opens the request, so after the first skip the AI service keeps it and charges much less for it.",
              "Nothing is sent twice, and older events go to the AI as one line each.",
              "On Gemini's free tier a request is about as large as before: the savings are on the other providers.",
            ],
          },
          {
            heading: "What the turn is about",
            icon: "eye",
            items: [
              "Each skip gives the AI in full your country, your neighbours, the countries most in the news or in dealings with you, every war and everything your orders name.",
              "The rest of the world goes in a line each, with its leader, its wars, its alliances and who holds its land.",
            ],
          },
          {
            heading: "A history that lasts",
            icon: "book",
            items: [
              "Your campaign's history is kept in tiers: the latest years in detail, older eras told more briefly.",
              "Treaties, deaths, changes of government and borders go into a record of facts that is never forgotten, however long the campaign runs.",
            ],
          },
        ],
      },
      {
        theme: "aiOverhaul",
        scene: "memory",
        title: "A Longer Memory",
        subtitle: "Old threads picked up again",
        lead: "The game now finds the past that matters to each turn, on your own device and with no extra AI requests.",
        sections: [
          {
            heading: "Related past events",
            icon: "star",
            items: [
              "A small model that ships with the game finds the old events closest to each skip's orders, wars and storylines, and shows the AI up to six of them.",
              "It is built in and always on, with nothing to download, and your events never leave your device for it.",
            ],
          },
          {
            heading: "Old diplomacy kept",
            icon: "people",
            items: [
              "A conversation untouched for over a game year and four time skips is kept on your device, and brought back when it matters to a skip, a leader's reply or the Advisor.",
              "What was agreed, promised or threatened in it always stays in view, so promises and grudges are never lost.",
            ],
          },
        ],
      },
      {
        theme: "aiOverhaul",
        scene: "setup",
        title: "Your AI, Your Way",
        subtitle: "Three choices and one switch",
        lead: "Setting up the AI is now three clear choices, and one switch tunes the game to a key without a request limit.",
        sections: [
          {
            heading: "Three ways to set up",
            icon: "gear",
            items: [
              "Gemini, the best free option.",
              "Command Code, recommended for the best quality: paste a key from its $10 GOAT plan and GLM 5.3 Flash is set up for you.",
              "Custom, for any provider and any model, or a model on your own computer.",
            ],
          },
          {
            heading: "My key has no request limit",
            icon: "plane",
            items: [
              "One switch at the top of Settings → AI → AI requests, for a paid key or a local model: My key has no request limit.",
              "Until you set it, My key has no request limit is on when your main AI provider is anything other than Gemini, and off for Gemini.",
              "With it on, the AI looks things up as it needs them: a time skip can use up to 8 requests, each sending less, and Background AI has no daily cap.",
              "It replaces Save AI requests and Unlimited requests. If you had Save AI requests off or Unlimited requests on, it is on. AI lookup functions are under Advanced.",
              "Setting up Command Code, or a model on your own computer, turns it on for you.",
            ],
          },
          {
            heading: "Edited prompts",
            icon: "note",
            items: [
              "An edited prompt passage can now be up to 20% longer than the built-in one. The Prompts tab counts each passage as you type, and Save waits until a passage that is too long is shortened or reset.",
              "A passage that was already longer, in a save, a scenario or an imported prompt pack, is never cut: the AI uses the built-in passage in its place until you shorten it, and the game tells you once.",
              "A scenario can switch on Bypass prompt length limit in its Prompts tab to keep longer passages. A new game started from it says first that it will use a lot more tokens than other scenarios.",
            ],
          },
          {
            heading: "In your language",
            icon: "book",
            items: [
              "The interface is in 36 languages, and 1,111 more of its lines are now translated.",
              "Translate with my AI, in Settings → General → Language, lets your own AI translate what the model on your device would.",
              "Scenarios can ship their own translations, made with your AI in the Workshop's Languages tab.",
            ],
          },
        ],
        button: "To the main menu",
      },
    ],
  },
  {
    // The owner, 2026-11-06: "when entering a game thats already opened ... dont do the whole music ramp up
    // thing. make it just go to the ingame music once your in" (runtime/ambientMusic.js reopensDrawnGame,
    // GameUI/main.jsx reopening).
    id: "2026-11-straight-back-into-the-music",
    kind: "minor",
    date: "2026-11-06",
    channel: "beta",
    banners: [
      {
        title: "Straight back into the game’s music",
        items: [
          "Going back into a game you already opened this session skips the opening music’s build-up: the game’s own music starts as soon as you are in.",
        ],
      },
    ],
  },
  {
    // MapLibre 6.16 with the game's own changes (Open-Historia/maplibre-gl-js, OPEN-HISTORIA.md): placement paced, sources
    // sharing their tile walks, clipping masks kept, tiles stored compactly. Measured on the production builds with the CPU
    // slowed 6x: panning 24 to 46 fps with terrain, 29 to 49 without; memory 3.1 GB to 1.9 GB. The land mask waits until the
    // map has stayed put (FrontLayers.jsx). On phones the browser's backdrop blur held the map to half its frame rate whatever
    // its strength, so the map paints the glass itself (Map/frostedPanels.js): 52 to 88 fps on the owner's phone.
    id: "2026-11-smoother-lighter-map",
    kind: "minor",
    date: "2026-11-06",
    channel: "beta",
    banners: [
      {
        title: "A smoother, lighter map",
        items: [
          "On modest computers the map now moves about twice as smoothly as you drag it around, with 3D terrain on or off, and battles replay more smoothly too.",
          "On phones the map now moves much more smoothly as you drag and pinch it, with the same frosted panels over it.",
          "On phones, country names on the far side of the globe no longer show through it.",
          "On a computer the game now uses over a third less memory with a big map open, and on a phone a little less.",
          "The map no longer catches for a moment when you let go of it near a war, and small, slow moves run without stutter.",
          "The map looks the same, though a few labels may sit a little differently, and while you move one can take a moment to appear.",
        ],
      },
    ],
  },
  {
    // A sweep for the text players read that no language pack held (2026-11-06): the update notices' lines, the
    // refusals and messages modules return (War Room, fleets, Workshop imports, shared games, a stopped skip), the
    // browser's own confirm() and alert() boxes (runtime/nativeDialogs.js) and the desktop app's menus and dialogs
    // (electron/uiWords.cjs). scripts/i18n/extractStrings.mjs now reads them, so the catalog test guards them.
    id: "2026-11-more-translated",
    kind: "minor",
    date: "2026-11-06",
    channel: "beta",
    banners: [
      {
        title: "More of the game in your language",
        items: [
          "Much more of the game is now translated: the update notices and their history, what the War Room and your fleets answer, the Workshop's imports and border check, joining a shared game, and why a time skip stopped.",
          "The boxes that ask you to confirm something, or tell you something went wrong, are in your language too.",
          "On the desktop app, the right-click menu and the box shown when the game's page stops are translated as well.",
        ],
      },
    ],
  },
  {
    // "add a feature to ship high quality api generated language packs with scenarios" (the owner, 2026-11-06):
    // scenario.languages (server/scenarioLanguages.js), the Workshop's Languages tab (ScenarioLanguagesPanel.jsx),
    // read first in a game (translator.js setScenarioLanguagePack).
    id: "2026-11-scenario-languages",
    kind: "minor",
    date: "2026-11-06",
    channel: "beta",
    banners: [
      {
        title: "Scenarios in your language",
        items: [
          "A scenario can now ship its own text translated: its name and description, its countries, regions and cities, its events and its politics.",
          "Scenario makers: open a scenario's Languages tab, pick the languages and press Generate. Your AI translates it all in a few large requests, and next time only what is new or changed.",
          "When a scenario has a translation for your language, you read it first, with no request of yours and no translation model.",
        ],
      },
    ],
  },
  {
    // "add an toggle to do translation with your api (still must require downloading the translation model, this
    // option exists if they are unhappy with the models quality)" (the owner, 2026-11-06): runtime/aiTranslation.js,
    // Settings → General → Language.
    id: "2026-11-translate-with-my-ai",
    kind: "minor",
    date: "2026-11-06",
    channel: "beta",
    banners: [
      {
        title: "Translate with your own AI",
        items: [
          "Languages with a translation model have a new switch in Settings → General → Language: Translate with my AI. Turned on, your AI provider translates what the model on this device would, in a few large requests that count against your AI requests. The model is still downloaded, and takes over whenever your AI does not answer.",
        ],
      },
    ],
  },
  {
    // A player's report (2026-11-06, 1836 France): every time skip fell back to the stand-in events, "Storyline
    // storyline-fr-franchise-1836 lowers pressure by 47 point(s), but its linked event(s) contain escalation/failure
    // cues": reforms that passed over a bloc that "rejects" them. The check read the events for words; "dont do
    // keywording its super unreliable" (the owner, 2026-11-06), so it is gone (AI/nativeWorldDirector.js).
    id: "2026-11-storyline-pressure-held",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Easing storylines no longer cost a time skip",
        items: [
          "A time skip that eases a storyline's pressure is no longer thrown away for the stand-in events because of the words in its events: the pressure the skip gives it stands.",
        ],
      },
    ],
  },
  {
    // "the hello welcome introduction switches languages about 2 times too fast. also it should fade out the last
    // language and fade in the new one" (the owner, 2026-11-06, of the native app), then: "make the greeting thing on
    // the electron apps be the same as on native": a greeting every 4.4 s, 0.6 s in and 0.6 s out (FirstSetup.jsx).
    id: "2026-11-slower-welcome",
    kind: "minor",
    date: "2026-11-06",
    channel: "beta",
    banners: [
      {
        title: "A slower welcome",
        items: [
          "The first-time setup's greeting now stays on each language for about four seconds, and fades one out before the next fades in.",
        ],
      },
    ],
  },
  {
    // The owner's file, 2026-11-06: "add this as an ingame song", then "for this one dont actually flatten the
    // loudness, let it be" (runtime/ambientMusic.js aKindOfHope, no `loud` table; public/audio/CREDITS.txt).
    id: "2026-11-a-kind-of-hope",
    kind: "minor",
    date: "2026-11-06",
    channel: "beta",
    banners: [
      {
        title: "A new song in a game",
        items: [
          "“A Kind Of Hope” by Scott Buckley now plays in a game, in turn with the others, as it was recorded.",
        ],
      },
    ],
  },
  {
    // A player's log, 2026-11-06 (round 637, desktop beta): time skips refused by Gemini as sent, 400 "Request contains an
    // invalid argument", each to the stand-in events (AI/main.jsx geminiFunctionCallRefusals); every restore point refused
    // by the server as too large (runtime/restorePointBudget.js); the world city list served as the app's page on the
    // desktop (server.js MAP_ASSETS_DIR); a landless State of Israel raised at its own name every skip (gameplay.js
    // raiseMissingCombatants); the Advisor's actions lost to a list closed over an open object
    // (GameUI/advisorBlocks.js closeObjectsBeforeList); and a third of the log one font warning per letter.
    id: "2026-11-long-campaign-fixes",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Fixes for long campaigns",
        items: [
          "A time skip Gemini refuses in the form it was asked is asked again at once in the other form, instead of ending in the stand-in events.",
          "Long campaigns keep their restore points: the oldest are let go once the archive grows too large to save, so undo keeps working.",
          "On the desktop app, the time skip can find towns from the world's city list again when it places forces.",
          "A country at war with no land left is no longer sent an army it has nowhere to stand.",
          "The Advisor's suggested actions are no longer lost when its list of them is closed one bracket short.",
        ],
      },
    ],
  },
  {
    // "I ordered my spy to assassinate head of state it succeed but nothing happened he still alive" (a player's
    // report, 2026-11-06): the skip was told only that the operation succeeded, wrote the death, and left the record's
    // leader in office. AI/covertOperationsDirective.js now says the target is dead and that the same event carries
    // the change of leader.
    id: "2026-11-assassinations-take-effect",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Assassinations take effect",
        items: [
          "A leader your agents assassinate is now gone for good: a successor takes their office in the same event.",
        ],
      },
    ],
  },
  {
    // Opus-MT en-bat (Latvian, Lithuanian), en-sk, en-et, en-el, en-he, en-ga, en-mt and en-gmq (Swedish), converted
    // for the game from Helsinki-NLP's models (none had a Transformers.js copy) and tried on the game's own kind of
    // text, 2026-11-06. Nobody publishes them on Hugging Face: they are read from the scenario repository's
    // translation-models branch (runtime/translationModels.js MIRROR, modelSources).
    id: "2026-11-nine-languages",
    kind: "minor",
    date: "2026-11-06",
    channel: "beta",
    banners: [
      {
        title: "Translation in nine more languages",
        items: [
          "You can now play in Latvian, Lithuanian, Slovak, Estonian, Greek, Hebrew, Irish and Maltese: a translation model, downloaded once, translates the game on your device.",
          "In Swedish, a translation model on your device now also translates the names and descriptions of scenarios and maps.",
        ],
      },
    ],
  },
  {
    // "get rid of this and instead have the country send you a message requesting assistance and the buttons appear
    // there. it should not explain what happens if you choose each option as that breaks immersion" (the owner,
    // 2026-11-06): the card over the map is gone; the ally that was attacked asks in a message (AI/gameplay.js) and
    // is answered under it (GameUI/warAndPeace.jsx CallToArmsCard).
    id: "2026-11-calls-to-arms-by-message",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Calls to arms come by message",
        items: [
          "An ally that is attacked now writes to you itself, and you answer it in the chat.",
        ],
      },
    ],
  },
  {
    // "it doesnt look like missile strikes actually ever happen despite the feature technically existing" / "make story
    // events be able to do strikes" (the owner, 2026-11-05): a strike was a battlefield line only (frontOrders), read
    // with Fronts on and a war under way. Events now carry their own (impacts.strikes), placed by frontTurn.js
    // placeStrikes and kept for the map whatever the battlefields do.
    id: "2026-11-strikes-on-the-map",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Missile strikes on the map",
        items: [
          "Missile launches and bombing runs the story tells of are now drawn on the map in every game, not only on a battlefield.",
        ],
      },
    ],
  },  {
    // "while scrolling, sometimes some ui elements trail behind for some reason creating a really wierd effect" (the
    // owner, 2026-11-05): a wheel scroll moved lists under a still cursor, and every row and button that passed under
    // it lit up and eased back out (styles.css control transitions). runtime/scrollHoverFreeze.js holds hover still
    // while a list scrolls; the menu cards' badges lost a blur that lagged their card.
    id: "2026-11-smoother-scrolling",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Smoother scrolling",
        items: [
          "Rows and buttons in the menu, Settings and other lists no longer light up and trail behind as they scroll past the cursor.",
        ],
      },
    ],
  },
  {
    // The HUD's glass and its buttons take the theme (runtime/uiTheme.js --oh-hud-bg…, --oh-ui-glass-*; the owner's
    // screenshots of the dock, date widget, map-mode switch and top bar, 2026-11-06). The translation model never
    // downloaded on Android: the app's http origin has no Cache Storage, so it is kept in IndexedDB
    // there (runtime/modelStore.js; a player's report, Arabic, Android stable #26).
    id: "2026-11-hud-themes",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Themed map controls",
        items: [
          "Your theme now colours the controls over the map too: the menu button, the top bar and Exit Game, the date, the dock, search, the Advisor button and the Political and Diplomatic switch.",
          "On Android, the translation model for your language downloads again. It failed every time before.",
        ],
      },
    ],
  },
  {
    // Opus-MT en-cs and en-fi (runtime/translationModels.js): tried on the game's own kind of text, 2026-11-05.
    // Latvian and Slovene had no model that read right (en-mul) or that the browser can fetch (en-bat, en-sla).
    id: "2026-11-czech-finnish",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Czech and Finnish",
        items: [
          "You can now play in Czech and Finnish: a translation model, downloaded once, translates the game on your device.",
        ],
      },
    ],
  },
  {
    // The interface themes (runtime/uiTheme.js, kernely's PR #955) reach the main menu (libraryBar.jsx), the popups
    // and the translation prompt; the first-time setup (GameUI/FirstSetup.jsx) asks for a language and a theme before
    // the vault door; the language changes where the player is (runtime/translator.js switchLanguage), a language
    // with a model only after its download, and no translation is an AI request; the Advisor's box lost its
    // placeholder and holds the microphone (AdvisorMic.jsx). The owner, 2026-11-05.
    id: "2026-11-themes",
    kind: "major",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        theme: "themes",
        scene: "palettes",
        title: "Themes",
        subtitle: "The game in your colours",
        lead: "Choose one of five palettes or mix your own, and the whole interface follows: the main menu, Settings, the panels and the popups.",
        sections: [
          {
            heading: "Five palettes",
            icon: "palette",
            items: [
              "Midnight Navy, Graphite, Forest, Oxblood and Sepia, or the original look.",
              "Or mix your own from a background, a surface and an accent colour.",
            ],
          },
          {
            heading: "Everywhere you look",
            icon: "star",
            items: [
              "The main menu, Settings, the Advisor, Diplomacy, Events and the popups all take your theme.",
              "Map, country and party colours never change, so they still mean what they did.",
            ],
          },
          {
            heading: "Where to find it",
            icon: "gear",
            items: [
              "Settings → General → Interface appearance, and in the first-time setup.",
            ],
          },
        ],
      },
      {
        theme: "themes",
        scene: "welcome",
        title: "Hello, in your language",
        subtitle: "A first-time setup",
        lead: "The first time the game opens it greets you in many languages, then asks for your language and your theme before the vault door.",
        sections: [
          {
            heading: "Your language",
            icon: "people",
            items: [
              "Changing the language in Settings now happens where you are, without going back to the main menu.",
              "Where a language needs its translation model, the game asks to download it once. Say no and the game stays in English.",
              "Translation never uses AI requests any more.",
            ],
          },
          {
            heading: "A cleaner Advisor",
            icon: "note",
            items: [
              "The message box no longer has words in it, and the microphone sits inside it.",
              "Start typing and the microphone steps aside.",
            ],
          },
        ],
        button: "Make it yours",
      },
    ],
  },
  {
    // MapLibre never kept a tile's painted terrain between frames once there were two stacks of layers: it does now,
    // ended by what changes it (Map/terrainCaches.js). Clipping masks are kept while the tiles are the same
    // (Map/clippingMasks.js), sources share what they work out (Map/sourceCaches.js), and the idle pulse asks the
    // world each whole-map question once and lets the map draw between its stages (runtime/worldLookups.js).
    // Every pixel and every prompt checked identical; on the owner's phone the pulse's freeze fell from 1.6 s to 0.45 s.
    // (Those three files have since become the game's own MapLibre: 2026-11-smoother-lighter-map.)
    id: "2026-11-less-for-the-gpu",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Less work for your graphics card",
        items: [
          "With 3D terrain on, the map now takes about a quarter of the graphics work it did while you look around it, so it runs smoother and cooler, above all on computers with modest graphics.",
          "Pinching to zoom on a phone stutters less.",
          "The freeze you could feel when a country was deciding whether to write to you is about a quarter as long, and the map keeps moving through most of it.",
          "The map looks just as it did: only the work behind it has changed.",
        ],
      },
    ],
  },
  {
    // The translator's on-device model (runtime/translationModels.js, translationWorker.js): Opus-MT for ar de es fr
    // id it nl pt ru zh (and da hu ro, which have no pack), downloaded once after the player says yes; the AI keeps
    // every other language and whatever the model's answer was refused for. The owner, 2026-11-05.
    id: "2026-11-translation-model",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Translation without AI requests",
        items: [
          "In German, French, Spanish, Italian, Portuguese, Dutch, Russian, Chinese, Arabic and Indonesian, names and descriptions a scenario adds can now be translated on your device by a model downloaded once, instead of by your AI model. The game asks before it downloads.",
        ],
      },
    ],
  },
  {
    // "A file downloaded by everyone who downloads the main app, a different file for the beta app ... only downloaded
    // once when the app is installed or when people update to this update and never again" (the owner, 2026-11-04).
    // The app shells do it (electron/appFile.cjs, mobile/android .../AppFile.java); the page and the website never do.
    id: "2026-11-install-count",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Counting installs",
        items: [
          "The app now downloads one small file from GitHub once, after it is installed or updated, so we can count how many people install it. Nothing about you is sent with it.",
        ],
      },
    ],
  },
  {
    // Two chats the owner sent, 2026-11-04: a "Meccan Alliance" condemnation of Iran shown twice, as Iran's own words,
    // and a "GSSTO" ultimatum to Tokyo and Toronto shown as Japan's. A chat's first line is said by whom the skip named
    // (AI/chatSpeaker.js), and a line the same sender just said is not added again (AI/chatFold.js).
    id: "2026-11-chat-opener-speaker",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Who wrote to you",
        items: [
          "A letter an alliance or organisation sends you is shown under its own name, no longer as the words of a country it is writing to.",
          "A country that writes first in a chat is added to that chat if it was not in it.",
          "The same letter no longer appears twice in a row in a chat.",
        ],
      },
    ],
  },
  {
    // The Advisor's microphone (GameUI/AdvisorMic.jsx, runtime/speechInput.js): the browser's or the phone's own
    // recogniser where there is one; in the desktop app Windows' or macOS's own (electron/speechSystem.cjs), and
    // Whisper base (80 MB) on the device where that cannot listen and on Linux. No AI request.
    id: "2026-11-advisor-microphone",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Speak to your advisor",
        items: [
          "The Advisor's input bar has a microphone beside Send. Press it and speak: what you say appears in the box, and it sends itself once you have been quiet for 3 seconds. Press it again to stop without sending.",
          "It costs no AI requests. In the desktop app, Windows or macOS recognises the speech itself; where it cannot, and on Linux, a speech model downloaded once does it on your computer.",
        ],
      },
    ],
  },
  {
    // Military power counts the men in full, each soldier's worth raised to the scenario's importance of technology
    // (runtime/militaryPower.js, warSettings.technologyWeight; the Wars feature's field); the owner's ask, 2026-11-04.
    id: "2026-11-importance-of-technology",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Importance of technology",
        items: [
          "A country's military power now counts all the men it can put under arms, times what each of them is worth by its arms, training and funding.",
          "Scenario authors set how much better arms outweigh more men in the scenario editor, under Wars in the Features tab. Left empty it is configured for the modern world; lower it for a world where numbers decided wars.",
        ],
      },
    ],
  },
  {
    // A post imported before (kept by post number in ui-settings `hubImported`, server/hubImported.js), or one the
    // library holds, is downloaded from its uncounted update copy (runtime/hubPosts.js downloadHubScenario); a post
    // with no update copy yet still counts. The owner's ask, 2026-11-04.
    id: "2026-11-reimports-not-imports",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Importing again is not an import",
        items: [
          "Importing a Community scenario you have imported before, even one you have since deleted, no longer adds to its number of imports.",
        ],
      },
    ],
  },
  {
    // The Wars feature's Pace of an advance setting removed: every game advances at the built-in pace (AI/frontsGate.js
    // frontsPace); the owner's ask, 2026-11-04.
    id: "2026-11-one-advance-pace",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Advances at one pace",
        items: [
          "The Wars feature no longer has a Pace of an advance setting. Troops in every game advance at the built-in pace, including games and scenarios that had changed it.",
        ],
      },
    ],
  },
  {
    // "When map looping is disabled in a scenario, you shouldn't be able to continue infinitely anyway", and the Third
    // Great Ninja War's picture (freeform, ±72°) showed empty ground past its top and bottom. The camera's bounds had
    // infinite longitudes, which switched off MapLibre's one-world hold, and the square's ±85° for every picture
    // (Map/cameraBounds.js). The owner, 2026-11-05: all custom basemaps, not just freeform ones.
    id: "2026-11-map-edges",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "The map stops at its edges",
        items: [
          "A scenario drawn on its own picture now stops at the picture's edges: you can no longer pan or zoom out past its top and bottom.",
          "With map looping turned off, the map now stops at its left and right edges instead of going on for ever.",
        ],
      },
    ],
  },
  {
    // An annexed Tunisia stayed in its own colour and name on the map though a click said its land was Italy's: the
    // player's forces at home (a battlefield standing in peace) kept listing its regions as "taken in name only", which
    // nothing standing ever finishes (runtime/fronts/battle.js readRegions; Map/frontOwnership.js drawnOwnersOf).
    // A player's report, 2026-11-05.
    id: "2026-11-annexed-land-on-the-map",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Annexed land on the map",
        items: [
          "A country you annex while your forces are built up at home now takes your colour and name on the map at once, instead of keeping its own. A game where this happened is drawn right as soon as it is opened.",
        ],
      },
    ],
  },
  {
    // The skip's build-up line was written `home: X~X~...`; Poland's ordered build-up came back with no line at all
    // and nobody was called up. The line now names the player (AI/frontPrompt.js playerRule). A player's report, 2026-11-05.
    id: "2026-11-build-up-line-named",
    kind: "minor",
    date: "2026-11-05",
    channel: "beta",
    banners: [
      {
        title: "Build-ups you order",
        items: [
          "A time skip is now told your own country's name in the line that calls up your forces at home, so a build-up you order is called up more reliably.",
        ],
      },
    ],
  },
  {
    // A Mac report, 2026-11-04: the app "opens then immediately closes". The packed Mac build starts as far as its
    // window in a simulated run; what is left to it is said and logged now (electron/main.cjs app.alreadyRunning,
    // window.shown, the system and folder in app.files, updater.relaunch; a launch update from a translocated copy waits for the next start; server.js EADDRINUSE through __ohFatal) and an Intel Mac's banner
    // download is its own zip (server/desktopDownload.js).
    id: "2026-11-mac-opening",
    kind: "minor",
    date: "2026-11-04",
    channel: "beta",
    banners: [
      {
        title: "Opening the game on a Mac",
        items: [
          "If you open the game from where you downloaded it rather than from Applications, an update it finds as it opens is installed the next time you open it, and the game opens straight away instead of restarting.",
          "Clicking the game in the Dock while it is running brings its window forward.",
          "On an Intel Mac, the download the update banner offers is the one built for Intel Macs.",
          "If the game cannot start because the connection it uses on your computer is taken, it says so instead of closing without a word.",
        ],
      },
    ],
  },
  {
    id: "2026-11-picture-edges-and-strike-targets",
    kind: "minor",
    date: "2026-11-04",
    channel: "beta",
    banners: [
      {
        title: "Map pictures keep their edges",
        items: [
          "A picture you add to a scenario's maps in the Workshop now keeps the edges its setup gave it, Q-BAM's exact ones included, so it stays lined up with the coastlines in the Workshop and in the game.",
        ],
      },
      {
        title: "Strike targets by name",
        items: [
          "In the War Room, an air strike sent at troops names the town nearest them plainly, without \"city:\" in front of it.",
        ],
      },
    ],
  },
  {
    // The province outline reads no feature-state on a map without region types, so a tile that loads applies the
    // regions' state to its fill alone (Map/provinceOutlineStyle.js); a playing paints and writes only what a frame
    // changes (Map/frontPaint.js unlessUnchanged, writeFrontField); MapLibre's worker drops its spare copies of the
    // regions file (Map/regionsSourceMemory.js) and the border worker keeps its segments as typed-array rows
    // (vnext/politicalBoundaryTopology.js SegmentTable): 2.35 GB to 1.97 GB on the modern world (2026-11-04).
    id: "2026-11-smoother-zooming",
    kind: "minor",
    date: "2026-11-04",
    channel: "beta",
    banners: [
      {
        title: "Smoother zooming and battles",
        items: [
          "Zooming in and out brings in new map detail with shorter pauses on most maps, above all on slower computers and phones.",
          "When a turn lands, its battles play out on the map about twice as smoothly, above all on slower computers and phones.",
          "A game on a large map, like the modern world, needs about a sixth less memory, so it is less likely to run short on computers and phones with little to spare.",
          "The map looks just as it did: only the work behind it has changed.",
        ],
      },
    ],
  },
  {
    // Troops taken off a battlefield far from the sea were refused a ship ("no sea is near where it would set out")
    // whenever they stood more than a day's march inland: now they go overland to a port of their country's on
    // their way (runtime/fronts/engine.js departTransport, transports.js departuresFor). A player's report, 2026-11-04.
    id: "2026-11-ships-from-ports",
    kind: "minor",
    date: "2026-11-04",
    channel: "beta",
    banners: [
      {
        title: "Troops sail from a port",
        items: [
          "Troops you send by sea from the War Room no longer have to stand by the coast: they go overland to one of your ports on their way, and sail from there.",
          "A transport that cannot set out because your country has no navy or no air arm now says so.",
        ],
      },
    ],
  },
  {
    // The War Room's Aircraft key counted only air units on the map, never a front's air arm (GameUI/warRoom.jsx
    // airUnitsOf given the whole world); the owner's report, 2026-11-04.
    id: "2026-11-aircraft-key",
    kind: "minor",
    date: "2026-11-04",
    channel: "beta",
    banners: [
      {
        title: "The Aircraft key works",
        items: [
          "In the War Room, the Aircraft key is no longer greyed out for a country whose only aircraft are the ones flying over its fronts: those can be sent to strike now.",
        ],
      },
    ],
  },
  {
    // The 3D terrain's exaggeration halved, 15 to 7.5 (Map/World.jsx); the owner's ask, 2026-11-03.
    id: "2026-11-gentler-terrain",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Gentler 3D terrain",
        items: [
          "Mountains and valleys on the 3D terrain now rise half as high as before.",
        ],
      },
    ],
  },
  {
    // The display mode setting and tidier game cards (a contributor's PR #935, with its review fixes).
    id: "2026-11-display-mode",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Windowed, maximized or fullscreen",
        items: [
          "In the desktop app, Settings → Display now chooses how the game's window is shown: in a window, maximized, or fullscreen, and remembers it for next time.",
          "Game cards show their date in your language, and long save names fit on the card.",
          "A game's Archive button has moved into its card's menu.",
        ],
      },
    ],
  },
  {
    // A contributor's PR #942, trimmed to the map card's button (GameUI/rostraOpen.js, opening Search), the dock's
    // phone and flags for full official names (resolvePolityFlag); the owner's choice, 2026-11-03.
    id: "2026-11-rostra-check-in",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Check in Rostra from the map",
        items: [
          "A region's card has Check in Rostra, which opens Rostra's Search on that country. Its posts load when you press Refresh there.",
          "Rostra's button is now a phone.",
          "Posts by countries known by their full names, such as the French Republic, show their national flags.",
        ],
      },
    ],
  },
  {
    // Rostra's Search tab (Listen in, back inside Rostra: GameUI/rostraSearch.jsx, runtime/placeFeed.js, the placeFeed
    // task), the leader's polls (runtime/socialFeed.js, the skip's pollResults) and the box behind the pen; the
    // owner's ask, 2026-11-03.
    id: "2026-11-rostra-search-polls",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Rostra: Search and polls",
        items: [
          "Rostra's Search tab finds any country or region and shows what ordinary people there are posting today. Each new place is one AI request.",
          "Search opens on your own country, where the Your country tab was.",
          "Ask a poll as your country's leader: the public votes during the next time skip, and the poll then shows the results and the public's verdict.",
          "The box to write a post now opens from the pen at the top of Rostra.",
          "A feed with nothing on it says so and offers Refresh, which asks for the first posts by the people who make the news. It is one AI request.",
        ],
      },
    ],
  },
  {
    // thekernely's #936-#939 (Advisor contacts: runtime/advisorThreads.js; party authoring: countryEditorPolitical.js;
    // metadata-only diplomacy replies) with the review's fixes (2026-11-03).
    id: "2026-11-advisor-contacts",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Advisor contacts and party details",
        items: [
          "The Advisor panel can hold more people to write to: add an official with a position and a personality, or your country's head of state or head of government, and each keeps a conversation of its own.",
          "Only your chief advisor puts Actions and Projects into effect; the others advise.",
          "The Workshop and the Country Editor now edit each party's native name, ideology, seats, founding year and colour, and the legislature's size and next election, and check that seats and support add up.",
          "A leader's reply with no words is shown as the error it is, and one that only answers your peace offer still makes the peace.",
        ],
      },
    ],
  },
  {
    // An Update downloads the post's update copy, which the hub does not count (runtime/hubFiles.js updateCopyOf;
    // the hub's index `updates`); the owner's ask, 2026-11-03.
    id: "2026-11-updates-not-imports",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Updates are not imports",
        items: [
          "Updating a scenario you got from the Community tab, or suggesting changes to it, no longer adds to its number of imports: only importing it does.",
        ],
      },
    ],
  },
  {
    // Terrain matrices sent as 32-bit floats, battlefield pictures no longer handed to hidden layers, the land mask
    // read only where it is on the screen, and names not compared again on every idle (2026-11-03).
    id: "2026-11-lighter-map",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "A lighter map",
        items: [
          "Moving and zooming the map takes less work, so it runs smoother, above all on slower computers with 3D terrain on.",
          "Letting go of the map near a war brings a shorter hitch.",
          "The globe turning on its own uses far less of your computer, so laptops and phones stay cooler while you read.",
          "The map looks just as it did: only the work behind it has changed.",
        ],
      },
    ],
  },
  {
    // Gemini wrote every event's places as objects of their parts; the check failed the answer, its retry and the
    // skip (AI/eventPlaces.js placesAsWritten; a player's Android report, 2026-11-03).
    id: "2026-11-places-as-written",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Long time skips on Gemini",
        items: [
          "A time skip no longer fails and asks again when Gemini writes the places of its events in its own format, so a year-long skip takes one request and keeps every event it wrote.",
        ],
      },
    ],
  },
  {
    // The Workshop's GPU region layer drew a converted map's regions where they had been (Editor/regionDisplay.js
    // regionFrame), and the game's camera stopped at 80°S on a scenario's own map (Map/World.jsx maxBounds); both
    // on Avatar: Resurrection (the owner's report, 2026-11-03).
    id: "2026-11-converted-maps-line-up",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Converted maps line up",
        items: [
          "Converting a map to another projection in the Workshop now shows its regions where they went, on the redrawn picture, instead of where they were.",
          "On a scenario's own map the camera now reaches the southern edge; the last rows below 80°S were out of reach.",
        ],
      },
    ],
  },
  {
    // A branched scripted event set to "Let the AI write it" was taken for missing when the AI told it in words of its
    // own, and the engine wrote the author's instruction as the event (AI/worldDirection.js sharesParentContextAnchor,
    // withoutAsides; a player's report, 2026-11-03).
    id: "2026-11-scripted-events-in-ai-words",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Scripted events in the AI's words",
        items: [
          "A scripted event set to Let the AI write it is told in the AI's words again, instead of appearing as the instruction you wrote.",
          "When a time skip does leave one out, the copy written in its place leaves out your [bracketed] notes to the AI.",
        ],
      },
    ],
  },
  {
    // A model's war, client state, relation or agreement written inside an event is carried out; a skip's events are
    // sent with impacts required, so Gemini no longer leaves them off (AI/jumpAnswerShelves.js,
    // gameplaySchemas.js withEventImpacts; the owner's reports, 2026-11-03).
    id: "2026-11-changes-where-they-belong",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Wars and client states take effect",
        items: [
          "A war, a client state, a relation or an agreement that an AI model writes inside an event now takes effect, scripted events included, and a time skip on Gemini no longer leaves out the changes its events tell.",
        ],
      },
    ],
  },
  {
    // Peace on any terms (runtime/peaceTerms.js: annexed, cessions, puppet, conditions), forces built up through
    // actions and projects only, and the fixes after 0.0.112 (the owner, 2026-11-03).
    id: "2026-11-peace-on-any-terms",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Peace on any terms",
        items: [
          "A peace can annex the other country whole, hand over regions by name, or make one side the other's puppet state, protectorate or client state.",
          "Add any other condition to your terms in your own words, and the next time skip carries it out.",
          "Leaders and time skips offer and accept peace on these terms too.",
        ],
      },
      {
        title: "Forces and fixes",
        items: [
          "Forces are built up through your actions and projects: order a mobilisation and the time skip calls them up round your cities. The Build up forces button is gone.",
          "Forces built up in peace show on the map again.",
          "Military power counts how well a country's forces are armed, led and funded far more than how many they are, and a country waits for its rating instead of being ranked by its population.",
          "The country panel has one Politics tab again.",
          "The update banner no longer offers the build you have just installed.",
          "Major update notices come before minor ones.",
          "A time skip in a game that tracks political parties is one AI request again, and a skip that has to check its turn separately always keeps a request for it.",
        ],
      },
      {
        title: "Politics, advisors and the air",
        items: [
          "Politics is one record: each country's Political World now carries what the Politics card had, native party names, ideologies, roles, seats, the legislature and the next election, and turns keep it up.",
          "A country's leader is one person everywhere: Rostra and the AI name whoever holds the office now, as the country panel does, and a save's latest Politics reading brings its government with it.",
          "Your advisor knows your wars as your general staff would: every front's line, strength and latest fighting, your standing orders, how weary each side is and what is on the table for peace.",
          "Deploy Aircraft works with the air arm that flies over your fronts when you have no air unit of your own on the map.",
        ],
      },
    ],
  },
  {
    // "Scripted events don't work at all or have any effect, Geopolitical events don't happen anymore" (a player's
    // report, 2026-11-03): changes written on an event are put where they belong (AI/jumpAnswerShelves.js).
    id: "2026-11-events-take-effect",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Events change the world again",
        items: [
          "Territory changes, client states and treaties that a time skip writes into its events now take effect, scripted events included, where some AI models had them thrown away.",
        ],
      },
    ],
  },
  {
    // "antartica has this strange bug where there are triangles cut out of the climate zones" (the owner,
    // 2026-11-03): the season's tint is map tiles now (Map/seasonTintTiles.js).
    id: "2026-11-season-tint-tiles",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Seasons drawn whole",
        items: [
          "The colours of the seasons no longer have triangles cut out of them near Antarctica when 3D terrain is on.",
          "The country ranking shows every country's flag, including countries known by their official names.",
        ],
      },
    ],
  },
  {
    // Forces built up at home round the cities and moved in the War Room; troops march to the front from inside their
    // country; call-ups sized by the country (the owner, 2026-11-02: runtime/fronts/home.js, march.js).
    id: "2026-11-forces-at-home",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Forces at home",
        items: [
          "Build up forces from your own country's page: they gather round your cities, as many as your men, supplies, war weariness and mustering allow, and more come in over the weeks after.",
          "The War Room opens for them in peace: draw routes to move them through your own land, to a border or anywhere at home.",
          "Send them into another country's land and the war with it begins; those near its front fight there.",
          "Other countries build up their forces and station them on their borders too.",
        ],
      },
      {
        title: "Armies march to the front",
        items: [
          "New troops are called up inside their country, the deeper the thinner its people are spread, and march to the front.",
          "Armies move half again as fast through their own side's territory as through the enemy's.",
          "Deploying troops no longer asks how many: your country calls up as many as it can.",
        ],
      },
    ],
  },
  {
    // "fully conquouring an enemy should end the war" (the owner, 2026-11-03), after a player's war on the
    // protectorate they had made went on for two years (warAndPeace.js endConqueredWars, endWarsOnPuppets;
    // playersWarsHold.js).
    id: "2026-11-wars-end-when-won",
    kind: "minor",
    date: "2026-11-03",
    channel: "beta",
    banners: [
      {
        title: "Wars end when they are won",
        items: [
          "A war ends when one side is fully conquered, or becomes the other side's puppet.",
          "Ordering a war of yours to end now offers your enemy peace, each side keeping what it holds; their government answers in the next time skip.",
        ],
      },
    ],
  },
  {
    // "replace the listen in feature with a new button where the projects button was where it opens a social media
    // application ... things that happen on the social media should be in the time skip ai's (simulation agent)
    // context", "on beta add the projects menu as a tab in the actions menu", "make sure the social media feature is
    // disableable in the scenario editor" (the owner, 2026-11-02).
    id: "2026-11-rostra",
    kind: "major",
    date: "2026-11-02",
    channel: "beta",
    banners: [
      {
        theme: "rostra",
        scene: "feed",
        title: "Rostra",
        subtitle: "The world, in its own words",
        lead: "A social network for the world you play in. Read what leaders, generals, journalists and celebrities post as time passes, post as your country's leader, and quote anyone.",
        sections: [
          {
            heading: "The people who make the news",
            icon: "people",
            items: [
              "Heads of state, ministers, generals, journalists, analysts and business leaders post about what happens in each time skip.",
              "Now and then a celebrity or an ordinary person posts about something that has nothing to do with world affairs.",
            ],
          },
          {
            heading: "Your own voice",
            icon: "flag",
            items: [
              "Post as your country's leader from the box at the top of the feed. Posting costs no AI request.",
              "Quote any post: the post you quote is shown inside yours.",
            ],
          },
          {
            heading: "Words have consequences",
            icon: "eye",
            items: [
              "The next time skip reads your posts as your leader's public words: allies, rivals, markets and crowds answer them.",
              "Leaders and journalists quote you back, and the Mentions tab gathers every post that answers or names you.",
            ],
          },
          {
            heading: "Find your way",
            icon: "map",
            items: [
              "Rostra opens from the third button of the dock. Tabs show everything, your country, your mentions and your own posts.",
              "A scenario can switch social media off in its Features tab.",
            ],
          },
        ],
      },
      {
        theme: "rostra",
        scene: "desk",
        title: "Projects moves into Actions",
        subtitle: "And Listen in steps aside",
        lead: "Projects & Operations is now the second tab of the Actions panel, so its old button could make room for Rostra.",
        sections: [
          {
            heading: "Projects & Operations",
            icon: "book",
            items: [
              "Open Actions and choose the Projects tab: the board works just as it did.",
              "Your advisor's button to open the board now opens that tab.",
            ],
          },
          {
            heading: "Listen in",
            icon: "phone",
            items: [
              "The Listen in button on a region's card and a country's panel has been removed.",
              "Rostra takes its place and asks for no AI request of its own: its posts come with each time skip.",
            ],
          },
        ],
      },
    ],
  },
  {
    // "have it already contain that" (the owner, 2026-11-02): the skip writes the figures a war needs itself (warFiguresPrompt.js).
    id: "2026-11-war-figures-in-skip",
    kind: "minor",
    date: "2026-11-02",
    channel: "beta",
    banners: [
      {
        title: "A war costs no extra requests",
        items: [
          "A time skip that starts a war now works out the strength, people and economy of the countries in it in its own answer, instead of asking the AI for them after the turn.",
          "So a skip is one request on the turns a war begins too, which matters most on a free key, where requests are what runs out.",
        ],
      },
    ],
  },
  {
    // The Game Master reads a request for what it means; wars open in any language; typed text is not translated (2026-11-02).
    id: "2026-11-game-master-wars",
    kind: "minor",
    date: "2026-11-02",
    channel: "beta",
    banners: [
      {
        title: "The Game Master does what you ask",
        items: [
          "The Game Master no longer turns down a declaration of war over its wording: a war you ask for is made, in any language.",
          "What a request leaves unsaid, such as who fights in a battle or which war an event belongs to, the game now works out itself instead of asking the AI again.",
          "When part of a request cannot be made, such as a war with a country that does not exist, the preview says so plainly and shows the rest.",
          "Wars that break out in a time skip are no longer lost when its events are written in a language other than English.",
          "Your orders and the Game Master's preview are no longer changed by the translation of the game's interface.",
        ],
      },
    ],
  },
  {
    // "add camera controls (press shift to tilt or turn) to beta" (the owner, 2026-11-02): as the native app has them.
    id: "2026-11-shift-to-turn",
    kind: "minor",
    date: "2026-11-02",
    channel: "beta",
    banners: [
      {
        title: "Hold Shift to turn and tilt",
        items: [
          "On a trackpad, dragging with two fingers now zooms the map, as pinching does.",
          "Hold Shift while you drag with two fingers to turn and tilt the map: sideways turns it, up and down tilts it.",
          "A right-button drag still turns and tilts the map, Shift with the arrow keys still does too, and Shift with a mouse wheel zooms in finer steps.",
        ],
      },
      {
        // "remove the context window ai setting from the settings" (the owner, 2026-11-02).
        title: "One AI setting fewer",
        items: [
          "Settings → AI no longer has a Context window field for each model.",
          "The game still learns how much a model can take from the model's own refusals, and tries it again by itself after a while.",
        ],
      },
    ],
  },
  {
    // The website's entry screen ("Enter Open Historia") removed: the demo notice comes up over the game (2026-11-02).
    id: "2026-11-straight-into-the-demo",
    kind: "minor",
    date: "2026-11-02",
    channel: "beta",
    banners: [
      {
        title: "Straight into the demo",
        items: [
          "On the website, Play the demo now opens the game itself: the entry page that stood in front of it is gone.",
          "The note that the browser version is a demo comes up over the game instead, once a visit.",
        ],
      },
    ],
  },
  {
    // A turn no longer reads the whole map for patrols it does not have, the land war reads it off the page, and the
    // map's names and catalog are not worked out twice as a game opens (2026-11-02).
    id: "2026-11-faster-turns",
    kind: "minor",
    date: "2026-11-02",
    channel: "beta",
    banners: [
      {
        title: "Faster games and turns",
        items: [
          "Games open sooner: the borders and country names come up earlier, above all on large maps.",
          "Turns end sooner, and the pauses as each one finishes are about half as long.",
          "A turn that draws a new battlefield no longer holds up the screen while it reads the map.",
          "Nothing about how the game plays has changed: only the work behind it.",
        ],
      },
    ],
  },
  {
    // Terrain and front work kept instead of redone each frame, and borders worked out off the page (2026-11-02).
    id: "2026-11-smoother-map",
    kind: "minor",
    date: "2026-11-02",
    channel: "beta",
    banners: [
      {
        title: "A smoother map",
        items: [
          "Moving, zooming and turning the map is far smoother, above all with 3D terrain on and wars on the map.",
          "Slower computers gain the most.",
          "The freeze of a few seconds that could strike mid-game, as a country got ready to write to you, is now a brief hitch at most.",
          "The map looks just as it did: only the work behind it has changed.",
        ],
      },
    ],
  },
  {
    // "in features rename the fronts section to wars and make it so you can toggle fronts, air troops, and navies for a
    // scenario", "make it so in the war room you can Deploy Aircraft", "make it so they can be intercepted and if they
    // are, the "fighters" in the air unit have a simulated battle" (the owner, 2026-11-01).
    id: "2026-11-deploy-aircraft",
    kind: "major",
    date: "2026-11-01",
    channel: "beta",
    banners: [
      {
        theme: "airRaid",
        title: "Deploy Aircraft",
        subtitle: "Wars, part by part",
        lead: "Send your air units to bomb the enemy's troops, the things they have built, or their cities, and watch for the fighters that rise to meet them. And a scenario now chooses which parts of war it has.",
        sections: [
          {
            heading: "Deploy Aircraft",
            icon: "plane",
            items: [
              "In the War Room, the Aircraft key beside Deploy: pick one of your air units, choose troops, a structure or a city, and click it on the map.",
              "The strike flies when time next passes. The ring on the map shows where its bombs will fall.",
            ],
          },
          {
            heading: "Intercepted",
            icon: "swords",
            items: [
              "The enemy's air units within reach may find the raid and rise against it. Then the fighters of both sides fight it out.",
              "What is left decides it: the bombers get through, get through in part, or turn back. Both sides lose aircraft.",
            ],
          },
          {
            heading: "What the bombs do",
            icon: "flag",
            items: [
              "Troops under the bombs lose strength, dug-in troops less. Your own troops under them are hit too.",
              "A structure is damaged or destroyed. A city loses people and economy, and its country grows wearier of the war.",
            ],
          },
          {
            heading: "Told and counted",
            icon: "book",
            items: [
              "The story is told each strike as it happened, the War Room shows what came of it, and the map plays the raid.",
              "Countries know the air war in their war stats, and their diplomacy weighs it.",
            ],
          },
          {
            heading: "Wars, part by part",
            icon: "gear",
            items: [
              "In a scenario's Features, Fronts is now Wars, with a switch each for Fronts, Air units and Navies.",
              "Switched off, that part of war is gone from the game: nothing of it is raised, sent or fought. Existing scenarios keep everything on.",
              "The scenario editor's War tab is now under Wars in the Features tab.",
            ],
          },
        ],
        button: "To the airfield",
      },
    ],
  },
  {
    // "battlefield ground drawn the way the ownership hand-over animation is, plus a moving front border"
    // (the owner, 2026-11-01): the battlefield draws its sides' regions itself, with the border where the
    // holders meet (Map/frontGroundLayer.js).
    id: "2026-11-moving-fronts",
    kind: "minor",
    date: "2026-11-01",
    channel: "beta",
    banners: [
      {
        title: "Fronts that move",
        items: [
          "Ground taken on a battlefield now looks just like the land of the country that holds it, on every basemap.",
          "The border moves with the fighting: it is drawn where the ground changes hands, not along the old border.",
          "Battlefields are quicker to draw, so the map stays smooth while a turn plays.",
        ],
      },
    ],
  },
  {
    // Distances follow the map's projection; the Workshop's scale line; the Flat Earth projection (2026-11-01).
    id: "2026-11-map-distances",
    kind: "minor",
    date: "2026-11-01",
    channel: "beta",
    banners: [
      {
        title: "Distances that follow the map",
        items: [
          "Troops, fleets, transports and aircraft measure their distances by the map's projection, so every map is as far across as the world it shows.",
          "On a freeform map every distance is a straight line, at the same scale everywhere.",
          "In the Workshop's Projection panel, draw a scale line and say how long it is: the whole map and its scenario are measured by it.",
          "A new Flat Earth projection shows the world as a round map with the North Pole at its centre.",
        ],
      },
    ],
  },
  {
    // A suggestion's border changes are groups of neighbouring regions; now it says how many regions (2026-11-01).
    id: "2026-11-suggestion-regions",
    kind: "minor",
    date: "2026-11-01",
    channel: "beta",
    banners: [
      {
        title: "Suggestions count their regions",
        items: [
          "When you suggest changes to a community scenario, the Borders line now says how many regions you merged into others, reshaped or added.",
          "Each border change is a group of neighbouring regions that is accepted or rejected together, so many merges can be a few changes.",
        ],
      },
    ],
  },
  {
    // The desktop app packs only what it runs (2026-11-01).
    id: "2026-11-lighter-desktop",
    kind: "minor",
    date: "2026-11-01",
    channel: "beta",
    banners: [
      {
        title: "A lighter desktop app",
        items: [
          "The desktop app is a smaller download: about 40 MB less on Windows.",
          "It takes up about 100 MB less space once installed.",
          "Updates have far fewer files to put in place, so they finish sooner.",
        ],
      },
    ],
  },
  {
    // PR #916 (DupliM2001), rebuilt on beta: the Politics tab, goal progress, picture basemaps, deals and annexations kept (2026-10-31).
    id: "2026-10-politics-and-goals",
    kind: "minor",
    date: "2026-10-31",
    channel: "beta",
    banners: [
      {
        title: "Parties, goals and promises kept",
        items: [
          "A Politics tab beside Diplomacy and Economy shows a country's government and its main parties, with their ideologies, leaders, seats and support. Ask for it once; the story moves it from then on.",
          "Under your standing goal, Assess progress says how far it has come: what is done, what stands in the way and what to do next.",
          "A deal agreed in a diplomatic chat is now kept as an agreement, and its terms are carried out when they fall due.",
          "An annexation an event tells of now happens on the map, and a country joining a war takes the side against the countries it names.",
          "In the map editor, a picture of a map asks how it is drawn and where it lies, stays sharp when you zoom in, and the mouse wheel zooms a whole level a notch.",
        ],
      },
    ],
  },
  {
    // Group diplomacy: countries added to a conversation, conversations renamed, members tagged (PR #917, 2026-10-31).
    id: "2026-10-group-diplomacy",
    kind: "minor",
    date: "2026-10-31",
    channel: "beta",
    banners: [
      {
        title: "Group diplomacy",
        items: [
          "Add countries to a diplomatic conversation with Add Country in its header.",
          "Rename a conversation with the pencil beside its title.",
          "In a group conversation, tag countries with the @ chips above the message box: only the countries you tag answer.",
        ],
      },
    ],
  },
  {
    // The phone layout: the main menu, the library's cards and the in-game buttons (PR #918, 2026-10-31).
    id: "2026-10-phone-layout",
    kind: "minor",
    date: "2026-10-31",
    channel: "beta",
    banners: [
      {
        title: "A tidier phone layout",
        items: [
          "On a phone, the main menu's tabs and buttons line up evenly, and searching and sorting the library take a row each.",
          "Game cards in the library are more compact on small screens.",
          "In a game on a phone, the menu, date and search buttons match in size, the advisor's button sits clear of the map switch, and the War Room button is smaller.",
        ],
      },
    ],
  },
  {
    // Peace offered through the diplomatic chats, when the AI decides it, with each country's war in its diplomacy (2026-10-30).
    id: "2026-10-peace-in-the-chats",
    kind: "minor",
    date: "2026-10-30",
    channel: "beta",
    banners: [
      {
        title: "Peace at the table",
        items: [
          "An enemy offers peace in its diplomatic chat with you, in its leader's own words, with the terms to accept or decline right there.",
          "Peace is offered only when a country decides to, not at a fixed weariness: a weary country may still fight on, a strong one may still want peace.",
          "Put your own terms with Peace in the chat with an enemy, and its leader answers them in the reply: accepts, declines or offers other terms.",
          "Countries at war know their own war in diplomacy: weariness, supplies, ground, battlefields and allies. One running short may ask you for help.",
        ],
      },
    ],
  },
  {
    id: "2026-10-ai-in-your-language",
    kind: "minor",
    date: "2026-10-29",
    banners: [
      {
        title: "Suggestions in your language",
        items: [
          "The suggested actions in the Actions panel are written in the language you play in again, not in English.",
          "Interactive events, intelligence briefings, country statistics and scripted events follow your language the same way.",
          "When you play in English, a scenario set to another language is still written in that language.",
        ],
      },
    ],
  },
  {
    id: "2026-10-community-dates",
    kind: "minor",
    date: "2026-10-29",
    banners: [
      {
        title: "Find scenarios by date",
        items: [
          "The Community tab's start and end date filters now find scenarios by the date they begin. Before, any date range showed nothing.",
          "Set only a start or only an end to see everything after or before it; scenarios set before the common era count too.",
        ],
      },
    ],
  },
  {
    id: "2026-10-discord-invites",
    kind: "minor",
    date: "2026-10-29",
    banners: [
      {
        title: "Invite friends from Discord",
        items: [
          "In a shared game, your Discord status shows the game as joinable: invite a friend from Discord and they get a popup in their game asking them to join.",
          "When someone asks to join your shared game from your Discord profile, you get a popup to accept or decline.",
          "In the desktop app, with Show what I am playing on Discord switched on.",
        ],
      },
    ],
  },
  {
    id: "2026-10-renamed-regions",
    kind: "minor",
    date: "2026-10-28",
    channel: "beta",
    banners: [
      {
        title: "Renamed regions and a tidier top bar",
        items: [
          "A region renamed by an event shows its new name on its place card and in each country's list of territory, for every player in a shared game.",
          "On a computer, the menu button at the top left is now the same height as the game's name and the Exit Game button beside it.",
        ],
      },
    ],
  },
  {
    id: "2026-10-fixes-from-reports",
    kind: "minor",
    date: "2026-10-28",
    banners: [
      {
        title: "Fixes from your reports",
        items: [
          "When an event says an army took a region, the region changes hands on that date if enough of that army's troops are nearby (more for a larger region): its nearest troops move in, and the other side's troops there fall back.",
          "Countries no longer run out of men after a front or two: drafts, reinforcements and the troops a deployment calls up come in again.",
          "When an event or your action makes a country another's puppet, vassal or protectorate, it now becomes one, and freeing, annexing or a revolt is recorded too.",
          "A time skip no longer makes a second copy of a unit already on the map; copies already in a save are removed, and deleting one removes only that one.",
          "On a map you drew yourself, real-world countries no longer creep into the country list. On phones, the Diplomacy panel's institutions fit the screen and the War Room button no longer covers the Actions panel.",
          "Scripted events are written in your language, and Antarctica's snow is no longer cut into by triangles when zoomed out.",
          "A time skip on a map with many countries finishes sooner: working out each country's statistics no longer rereads the whole map for every name.",
        ],
      },
    ],
  },
  {
    // What a real-key test of the game found (2026-10-28).
    id: "2026-10-ai-mended",
    kind: "minor",
    date: "2026-10-28",
    channel: "beta",
    banners: [
      {
        title: "The AI, mended",
        items: [
          "The Game Master can start wars again: a unit's orders put in other words, or an answer sent back in an odd format, no longer spoil the preview.",
          "A battlefield the AI named with a code is called by its sides instead, such as \"France - Italy front\", in new games and saved ones.",
          "A war's name no longer carries part of its cause after it.",
          "The AI console now shows how many tokens each of your advisor's answers used.",
          "Your advisor no longer measures a country's military strength by how many regions it holds.",
        ],
      },
    ],
  },
  {
    id: "2026-10-spies-with-reason",
    kind: "minor",
    date: "2026-10-28",
    banners: [
      {
        title: "Spies with a reason",
        items: [
          "Foreign agents in your country now come from those with a reason to send them: your enemies and rivals, and powers with a real stake in your affairs.",
          "A country with no interest in you, or no spy service to speak of, no longer plants agents in your country.",
        ],
      },
    ],
  },
  {
    // The time skip was never shown the regions nobody rules, so an order to take the wild land next door could not
    // be carried out; and a week's reason for a change to a country replaced that country's whole description
    // (Discord spike, 2026-10-28). Then (2026-10-29): wild land one sea away counts as within reach by ship, a
    // patrol keeps to its own ground (a fleet was drifting onto the coast), and in a shared game a player's letter
    // carries the game date, a letter to an AI government waits while a week is played, and each player has an
    // advisor of their own government who brings them its secrets.
    id: "2026-10-unruled-land",
    kind: "minor",
    date: "2026-10-29",
    banners: [
      {
        title: "Wild land and a confidant",
        items: [
          "On maps with land no country rules, the story now knows which of it lies beside each country, or across a strait or a bay from its coast, so an order to settle or take it can be carried out.",
          "A country's description from the scenario now stays as written when the story changes something about it, instead of being replaced by a one-line note.",
          "Fleets on patrol now stay at sea, and armies on patrol stay on land, instead of drifting onto the coast or into the water.",
          "In shared games, each player has an advisor from their own government, who brings them in Diplomacy what it learns in secret.",
          "In shared games, letters between players now show the game date.",
          "In shared games, letters to countries the AI plays, and new goals, can't be sent while a week is being played: send them once its news is in. Letters between players still go through.",
        ],
      },
    ],
  },
  {
    id: "2026-10-zoom-keys",
    kind: "minor",
    date: "2026-10-27",
    banners: [
      {
        title: "Zoom in and out",
        items: [
          "On a computer, Ctrl and = (or +) now makes everything larger again, as Ctrl and - makes it smaller.",
          "Ctrl and 0 puts the size back to normal. On a Mac, use Cmd.",
        ],
      },
    ],
  },
  {
    // "make it so you can do all the map controls with 2 fingers on a trackpad, and make it so mouse you can just
    // right click to do them"; "make it so on track pad, a one finger click and drag pans but 2 finger drag turns
    // tilts and rotates" (the owner, 2026-10-27).
    id: "2026-10-turn-and-tilt",
    kind: "minor",
    date: "2026-10-27",
    channel: "beta",
    banners: [
      {
        title: "Turn and tilt the map",
        items: [
          "Drag with the right mouse button to turn and tilt the map: sideways turns it, up and down tilts it.",
          "On a trackpad, a two-finger drag now turns and tilts the map, both at once, instead of zooming. Pinch to zoom.",
          "A one-finger click and drag still moves the map, and a mouse wheel still zooms.",
          "It works the same in the War Room, and Shift with the arrow keys still turns and tilts the map too.",
        ],
      },
    ],
  },
  {
    id: "2026-10-globe-and-renames",
    kind: "minor",
    date: "2026-10-27",
    banners: [
      {
        title: "A smoother globe",
        items: [
          "Globe rotation and celestial star rendering run smoother with fewer frame drops.",
          "A city renamed in your game shows its new name in its place popup as well as on the map.",
          "A city renamed by an event is renamed on the map more reliably.",
        ],
      },
    ],
  },
  {
    // A shared game's players whose groups founded countries stayed seated on the groups, so the AI played the new
    // countries' armies and wars and their secrets reached no one; every AI letter went to the host's seat; and a
    // capital a country named was never starred on the map; and the time skip's prompt named every player's
    // polity together as if one ("Northreach and Eastwatch is played by a human") (Discord spike, 2026-10-27).
    id: "2026-10-founded-countries",
    kind: "minor",
    date: "2026-10-27",
    banners: [
      {
        title: "Your country, your mail",
        items: [
          "In a shared game, when your people found a country of their own and hand it their land, you now play that new country from then on.",
          "Its armies, its wars and what only its government knows are yours, along with your queued orders and conversations. Before, the AI took the new country over.",
          "The new country's leader, government and goals are written from your story, as for any country the world founds.",
          "In a shared game, each letter a government writes now reaches the player it was written to. Before, every letter went to the host.",
          "A city a country makes its capital now gets the capital's gold star on the map.",
          "In a shared game, the AI now treats each player's country as a country of its own, with its own aims, even when two players are at war. Before, it could read them as one.",
        ],
      },
    ],
  },
  {
    // A few panels showed a game date as stored (0354-02-19), and the time skip's troop orders with a mistyped year
    // (2354 for 0354) were moved to the week's first day (Discord spike, 2026-10-27).
    id: "2026-10-dates-and-orders",
    kind: "minor",
    date: "2026-10-27",
    banners: [
      {
        title: "Dates as you read them",
        items: [
          "Dates in the institutions, projects, unit, place and country panels now read as 19 February 354, as the rest of the game writes them.",
          "A troop order given for a day of the week is now carried out on that day, even when its year came out wrong in the order.",
        ],
      },
    ],
  },
  {
    // The Workshop's selection gained a Fit to background slider: the selected regions' coasts are pulled onto
    // the shore the background picture, reference image or basemap shows (2026-10-27).
    id: "2026-10-fit-to-background",
    kind: "minor",
    date: "2026-10-27",
    banners: [
      {
        title: "Coasts that follow the map",
        items: [
          "In the map editor, select regions and slide Fit to background: their coasts move onto the shoreline your background picture shows.",
          "It works on your own map picture and the reference image you trace, and on the built-in basemaps where your regions already cover the land.",
          "The further you slide, the further a coast may move to find the shore. Slide back to Off to put it back, or undo it like any edit.",
          "Only coasts move: a border between two land regions keeps its line, and only its end slides onto the shore, so neighbours still meet.",
        ],
      },
    ],
  },
  {
    id: "2026-10-peace-and-weariness",
    kind: "minor",
    date: "2026-10-26",
    banners: [
      {
        title: "Peace, weariness and the phone",
        items: [
          "Once a war ends in peace, the War Room button for it goes away straight away.",
          "Calls to arms in a war that has ended lapse, so leaving one unanswered no longer costs you reputation.",
          "Peace terms show your own country's war weariness beside your enemy's, with a word for how weary each is.",
          "Listening in on a region now opens on its country's feed first.",
        ],
      },
    ],
  },
  {
    // Claude Opus 5.5 and Sonnet 5.5 refused forced tool choice and temperature (test sessions, 2026-10-26).
    id: "2026-10-newer-claude",
    kind: "minor",
    date: "2026-10-26",
    banners: [
      {
        title: "Newer Claude models",
        items: [
          "Claude Opus 5.5 and Sonnet 5.5 now answer every task: time skips and country sheets no longer fail when they turn down settings older models took.",
        ],
      },
    ],
  },
  {
    // Every time skip event was shown to every player of a shared game, so a covert order's outcome reached its
    // targets and rivals (Discord spike, 2026-10-26).
    id: "2026-10-shared-secrets",
    kind: "minor",
    date: "2026-10-26",
    banners: [
      {
        title: "Secrets stay secret in shared games",
        items: [
          "When several people play, what your government does in secret is now told to you alone: the other players no longer read the outcome of your covert orders.",
          "Anyone in on the secret, or who uncovers it, is told too.",
          "What others could see happen, such as ships sailing or a minister dismissed, can still reach them as news of its own.",
        ],
      },
    ],
  },
  {
    // A scenario whose oceans are regions of their own put a new fleet past the map's bottom edge: the placer took
    // the sea for "where no region is" (Discord spike, fantasy scenario, 2026-10-26).
    id: "2026-10-fleets-at-sea",
    kind: "minor",
    date: "2026-10-26",
    banners: [
      {
        title: "Fleets set sail on the right water",
        items: [
          "On maps where the seas are drawn as regions of their own, a new or moved fleet could be put past the edge of the map, where no one could see it.",
          "Fleets now go to the water off their coast, inside the map, and sea regions count as sea when the game places ships and armies.",
        ],
      },
    ],
  },
  {
    // A player at war with Ireland had no War Room: the war was kept as Britain and Ireland against "1" and "2"
    // (battle-of-europe-session-2, 2026-10-25).
    id: "2026-10-war-sides",
    kind: "minor",
    date: "2026-10-25",
    banners: [
      {
        title: "Wars have the right sides",
        items: [
          "A war you declared could be recorded with you and your enemy on the same side, so no front opened and the War Room button never appeared.",
          "Such a war is now read the right way round when your game opens: its front opens on the next time skip, and with it the War Room.",
          "New wars can no longer be recorded that way.",
        ],
      },
    ],
  },
  {
    // "get rid of the idle troop animation that makes it look like they are at war or battling" (the owner, 2026-10-25).
    id: "2026-10-still-fronts",
    kind: "minor",
    date: "2026-10-25",
    banners: [
      {
        title: "Quiet fronts stay quiet",
        items: [
          "Between time skips, troops on a front no longer push forward and fall back, and the ground along it no longer flickers between the two sides' colours.",
          "A front now stands still until the next time skip, when what really happened is played out on the map as before.",
          "Nothing about the fighting itself has changed.",
        ],
      },
    ],
  },
  {
    // "the ai is mistaking itself as being the player country talking to the united states (its talking to washington
    // but it is playing the united states)" (the owner, 2026-10-25).
    id: "2026-10-own-voice",
    kind: "minor",
    date: "2026-10-25",
    banners: [
      {
        title: "Countries speak for themselves",
        items: [
          "Countries that write to you, or answer you in a conversation, are now told plainly which country they are and that you are the one they are writing to.",
          "A message shown as another country's should no longer read as your side of the exchange, such as the United States telling Washington to back off.",
          "This covers replies in your conversations, notes sent after events, and notes sent between turns.",
        ],
      },
    ],
  },
  {
    id: "2026-10-interactive-offers",
    kind: "minor",
    date: "2026-10-25",
    banners: [
      {
        title: "Interactive events, less often",
        items: [
          "A time skip now offers an interactive event about one skip in five: one in four when it has an event worth playing out, and never on the skip right after the last offer.",
          "A scene you play out no longer shortens the wait for the next offer.",
          "Campaigns that start on the same date no longer get their offers on the same skips.",
        ],
      },
    ],
  },
  {
    id: "2026-10-faster-updates",
    kind: "minor",
    date: "2026-10-25",
    banners: [
      {
        title: "Faster updates",
        items: [
          "An update found as the game opens no longer spends minutes going through every file you already have: it checks them against the list the last update left, in a second or two.",
          "Only what changed is downloaded, as before, and the game restarts on the new version.",
          "The first update after installing the game from its installer still goes through every file once.",
        ],
      },
    ],
  },
  {
    id: "2026-10-espionage-part-2",
    kind: "major",
    date: "2026-10-24",
    banners: [
      {
        theme: "espionage2",
        scene: "orders",
        title: "Espionage, Part 2",
        subtitle: "Orders in the dark",
        lead: "Your agents now take orders. Send them after a country's army or its science, or have them sabotage, recruit and assassinate: the world feels what they do, and unless one is caught and made to talk, never learns it was you.",
        sections: [
          {
            heading: "Orders",
            icon: "chess",
            items: [
              "Tell each network what to collect on: diplomacy, the military, research and technology, economic policy or internal politics.",
              "Order an operation: sabotage, recruit a source, assassinate, or anything else you can put in words.",
              "Each order shows its odds of success and its risk of capture before you give it.",
            ],
          },
          {
            heading: "In the world",
            icon: "eye",
            items: [
              "An operation is carried out during the next time skip, and the world reacts to what it did.",
              "An operation that is never traced is never tied to you: the world only sees what happened.",
              "A recruited source makes its network harder to catch, and its reports draw on what the source knows.",
              "How much of an intercept you can read now rests on your own service: a world-class one reads nearly every word, a weak one only scraps.",
            ],
          },
        ],
      },
      {
        theme: "espionage2",
        scene: "custody",
        title: "Not Every Agent Talks",
        subtitle: "Caught is not the same as identified",
        lead: "A captured agent is not always made to say who sent them. One who never talks dies under interrogation, and the trail ends there.",
        sections: [
          {
            heading: "Your agents",
            icon: "people",
            items: [
              "An agent of yours who is caught may die in custody without giving you away, and the country that caught them never learns who sent them.",
              "The Operations log in the Intelligence tab keeps what every operation came to.",
            ],
          },
          {
            heading: "Theirs",
            icon: "wall",
            items: [
              "A foreign agent your service catches is not always identified either: when they die under interrogation, there is no one to expel or turn.",
              "When your service does learn who sent them, you decide as before: expel them, or turn them.",
            ],
          },
        ],
        button: "To the field",
      },
    ],
  },
  {
    // "the deployment tool in the war room doesnt seem to work. it does draw the line, but the troops are never actually
    // deployed" (the owner, 2026-10-24).
    id: "2026-10-deploy-calls-up",
    kind: "minor",
    date: "2026-10-24",
    banners: [
      {
        title: "The Deploy tool deploys troops",
        items: [
          "In the War Room, drawing a deployment line or placing a swarm now calls up fresh troops there. They come in when time next passes.",
          "Choose how many formations to call up as you draw it. Leave it empty for as many as a usual draft, or put 0 to only move where new troops arrive.",
          "It works where your army is already large: only the men your country has left and the room along the front limit it.",
          "The deployment's card says how many are coming, how many came, or why none could be called up, such as no men left to serve.",
          "Levies, drafts and reinforcements still come in on the line or at the swarm's place afterwards.",
        ],
      },
    ],
  },
  {
    // "there is a report that on the android version during a time skip it just completely freezes permenantly and
    // you cant click any buttons or do anything" (the owner, 2026-10-23).
    id: "2026-10-skip-freeze",
    kind: "minor",
    date: "2026-10-24",
    banners: [
      {
        title: "Time skips no longer freeze",
        items: [
          "A time skip no longer freezes the game on phones in scenarios with many countries, vassals and treaties, such as 1836: The Victorian Era.",
          "Time skips are faster everywhere: the game works out who is who in the world's treaties and vassals once per check, and copies each country's politics far less often.",
          "Nothing in your games changes: the same countries, treaties and vassals, worked out faster.",
          "On a computer, an update found as the game opens no longer leaves its screen not responding.",
        ],
      },
    ],
  },
  {
    id: "2026-10-games-and-groups",
    kind: "minor",
    date: "2026-10-17",
    banners: [
      {
        title: "Games, groups and the map editor",
        items: [
          "Archiving or deleting the game you have open takes you back to the menu, an archived game can be deleted from its card, emptying Recently deleted works everywhere, and a diplomacy message's copy button stays while you reach for it. In the Actions tab, the suggested actions and your own open one at a time. Your own Agent can be OpenCode as well.",
          "Create a faction is now part of Play as a group, and choosing a group's area shows the country picker's map.",
          "The map follows the story: a country that replaces another takes its land, an annexation you order reaches the map when the turn tells it, a war under an armistice can still be settled, and a war fought overseas opens a battlefield where your troops stand on the enemy's land.",
          "The map editor is laid out anew in the menus' style, with its sidebar on the right or the left, quicker tools, smooth zooming even on very detailed maps, pasted regions kept to the map's own detail, a Simplify button, and fewer notes in the way. A new map starts on the world map, the hand-drawn one with the most regions, or on the legacy world map, Modern Day's own.",
          "The Community tab can show only the scenarios that begin between two dates, and publishing says when a scenario's file is too large for GitHub.",
          "Modern Day is played on the real world's provinces again, and campaigns begun on the hand-drawn map keep it as Modern Day (classic map); the Northern Forests climate zone is redrawn.",
        ],
      },
    ],
  },
  {
    id: "2026-10-country-picker-cards",
    kind: "minor",
    date: "2026-10-17",
    banners: [
      {
        title: "A bigger country picker",
        items: [
          "Choosing a country opens a larger picker: the map beside a list of the countries you can play.",
          "Each country in the list shows its flag where one is known, and its colour on the map.",
          "The map and the list use the scenario's own country colours.",
          "Scenario cards show their cover whole, with the name and description below it.",
          "Community cards line up, with their counts and buttons on one line at the bottom.",
        ],
      },
    ],
  },
  {
    // "make it so you can also deploy "armies" which are just groups of troops not arranged in a front", "a group
    // should also be run by a single general. using the deploy tool should give the option to do a front or swarm",
    // "troops should move independantly like they do in fronts", "JUST MAKE IT DEPLOY IN A GROUPED FORMATION TO
    // START. what happens after they are deployed is UP TO THE ENGINE AND THE PLAYERS ORDERS" (the owner, 2026-10-16).
    id: "2026-10-swarms",
    kind: "major",
    date: "2026-10-16",
    banners: [
      {
        theme: "swarms",
        title: "Swarms",
        subtitle: "Armies before there were fronts",
        lead: "Fronts have not always existed. Troops can now be deployed as a swarm: grouped together at one place under a general of their own, instead of strung along the border.",
        sections: [
          {
            heading: "A front or a swarm",
            icon: "flag",
            items: [
              "In the War Room the Deploy tool asks which: draw a line for a front, or click a place for a swarm.",
              "Your levies, drafts and reinforcements come in there grouped together, and join the swarm while it is near; once it has marched on, the next ones come in as a new swarm.",
            ],
          },
          {
            heading: "One general",
            icon: "people",
            items: [
              "Every swarm comes under a general of its own, who commands it as any general does: talk to him, light up his troops or pick them out.",
            ],
          },
          {
            heading: "Fought like any troops",
            icon: "swords",
            items: [
              "Once deployed, a swarm's troops are troops like any other: they move and fight one by one, as your orders and the battle decide.",
            ],
          },
          {
            heading: "Through the ages",
            icon: "book",
            items: [
              "In games set before 1900 a war's troops come as swarms; from 1900 on, along fronts.",
              "Scenario designers choose how their scenario's wars are fought, and how each side of a front it begins with is deployed.",
            ],
          },
          {
            heading: "The vault door",
            icon: "gear",
            items: [
              "The vault door now always opens the first game after an update. Its one setting, Every time the game opens, shows it at every start.",
              "The Economy tab opens again for every country: it no longer stops on a stat sheet error.",
            ],
          },
          {
            heading: "Military power",
            icon: "chess",
            items: [
              "Your military figures now change with what you do: training, new weapons, a bigger defence budget and a larger army raise them over the years, and losses and cuts lower them.",
            ],
          },
        ],
        button: "To the field",
      },
    ],
  },
  {
    // Beta's PR #884 (Briekdr), and alpha's last two, brought into the lab on 2026-10-15. A minor update
    // ("diplomatic map should be marked a minor update", the owner).
    id: "2026-10-diplomatic-map",
    kind: "minor",
    date: "2026-10-16",
    banners: [
      {
        title: "The Diplomatic Map",
        items: [
          "Switch the map between Political and Diplomatic at the bottom right, under the advisor's button, or in Settings, Map: every country, and the ground taken on a battlefield, takes the colour of where it stands with you.",
          "A legend beside the switch says what each colour means.",
          "Each time the game opens, the map starts on Political.",
          "Settings has a Sound page for the music, its volume and the sound effects.",
          "Dragging the map glides more smoothly, and the map no longer stays stuck on loading when a tile server stalls.",
          "Your AI key can be shown or hidden as you type it.",
          "In a shared game, a guest's institution business no longer takes the host's own threads with it.",
        ],
      },
    ],
  },
  {
    id: "2026-10-wars-and-fronts-2",
    kind: "major",
    date: "2026-10-16",
    banners: [
      {
        theme: "warsAndFronts2",
        scene: "front",
        title: "Wars and Fronts",
        subtitle: "Part Two",
        lead: "Wars are fought by troops who tire, dig in and run short, under skies that turn, against a commander who thinks days ahead.",
        sections: [
          {
            heading: "Troops of flesh and steel",
            icon: "swords",
            items: [
              "Troops tire as they march and fight, and recover at rest.",
              "Armies muster over weeks, along a curve the scenario sets.",
              "Each country fights with its own quality, technology, arms and mix of units.",
              "Every country is rated against every other: how well it fights, its army, navy and air force, what its forces have to spend, and its people. Its strength comes from these, never from how much land it holds.",
              "Scenario designers rate every country at once, twenty to a request, and the ratings ship with the scenario. A country left out is rated when the game first needs it.",
              "Ground on a battlefield changes hands only where troops take it.",
            ],
          },
          {
            heading: "Walls and supplies",
            icon: "wall",
            items: [
              "Fortified lines must be broken through, and take time to build.",
              "War resources pay for fortifications, and your economy refills them.",
              "Harsh winters wear down every army caught out in them.",
            ],
          },
          {
            heading: "In the air and at sea",
            icon: "plane",
            items: [
              "Every country at war flies its air arm over its battlefields, to support its troops, strike the enemy's, or stay grounded.",
              "You can see each side's aircraft circling over the battlefields.",
              "Command your fleets: patrol, blockade, escort or seek battle.",
            ],
          },
          {
            heading: "The War Room",
            icon: "flag",
            items: [
              "Fortify: draw a line to be built and choose how strong.",
              "Deploy: draw where your reinforcements come in.",
              "Fleets: give your ships their stations and orders.",
              "Supply: see which of your ground is stretched or cut off, and which of theirs is cut off.",
              "Rehearse the next week: see where the front would be with your orders as they stand.",
              "Weather ahead: the next two weeks of weather, to time an offensive by.",
            ],
          },
        ],
      },
      {
        theme: "warsAndFronts2",
        scene: "commander",
        title: "A Commander Worth Fearing",
        subtitle: "It thinks days ahead",
        lead: "The countries you fight no longer follow a script. They plan.",
        sections: [
          {
            heading: "It looks ahead",
            icon: "chess",
            items: [
              "Like a chess engine, it rehearses a dozen plans days ahead on a copy of the battle and chooses the best.",
              "It weighs ground, towns, capitals, its strength, its supply, and troops nearly cut off.",
            ],
          },
          {
            heading: "Trained to win",
            icon: "star",
            items: [
              "Trained in thousands of fair duels on random battlefields, it beats every simple habit, from always attacking to always digging in.",
              "A deep thrust into its land is answered with a counter-offensive.",
              "It thinks away from the page, so the map stays smooth while it does, and on a computer it thinks the next turn through while you read.",
              "On a computer with several cores it weighs its plans on all of them at once, so war turns go faster.",
            ],
          },
          {
            heading: "Scripted wars",
            icon: "flag",
            items: [
              "Scenario designers can script a war to be lost: that side is led by a plainer commander, and good play can still turn it.",
              "The difficulty sets who you face: a plainer commander on the easy levels, one that weighs how you are likely to answer on the hard ones.",
            ],
          },
          {
            heading: "Know your enemy",
            icon: "eye",
            items: [
              "An agent in one of their countries finds out what their staff plans, and your aircraft see where it sends its troops.",
              "When a war ends, an after-action report tells its turning points, and stays to be read again.",
            ],
          },
        ],
        button: "To the front",
      },
    ],
  },
  {
    // An update of its own, with its own look: "have the weather update have its own custom major update post rather
    // than being on the main wars and fronts post" (the owner, 2026-10-16).
    id: "2026-10-seasons-and-weather",
    kind: "major",
    date: "2026-10-16",
    banners: [
      {
        theme: "seasonsAndWeather",
        title: "Seasons and Weather",
        subtitle: "The ground fights back",
        lead: "The world has climates now. Every front lives through its seasons, and the weather decides as much as the generals do.",
        sections: [
          {
            heading: "Climate zones",
            icon: "map",
            items: [
              "Seasons and weather follow climate zones drawn across the world: the real world's on the built-in maps, or a scenario's own.",
              "Clear skies are the commonest weather of all.",
            ],
          },
          {
            heading: "Weather that fights",
            icon: "rain",
            items: [
              "Rain, storms, mud, snow, blizzards, frost, heat and fog slow armies, blunt attacks and wear troops down.",
              "The weather is drawn on the map in each zone's own shape, at every zoom; Settings has a switch for it.",
              "Your advisor knows the season and the weather.",
            ],
          },
          {
            heading: "Ice and ground",
            icon: "snow",
            items: [
              "Lakes and seas can freeze hard enough to cross, and thaw under those still on them.",
              "Rough ground slows an advance.",
            ],
          },
        ],
        button: "Into the weather",
      },
    ],
  },
  {
    // Released before there was a notice to tell of it: "even though its already been released, make a banner for
    // the music update with large floating musical notes that are interactive and music themed" (the owner).
    id: "2026-10-music",
    kind: "major",
    date: "2026-10-13",
    banners: [
      {
        theme: "music",
        title: "The Music",
        subtitle: "A score for every campaign",
        lead: "Open Historia has a soundtrack now, music by Scott Buckley that follows you from the menu to the battlefield.",
        sections: [
          {
            heading: "From the menu to the front",
            icon: "note",
            items: [
              "The menu plays Passage Of Time and Clear Skies, taking turns each visit.",
              "Opening a game swells into the piece's own dramatic build, timed to land as the map appears.",
              "The War Room and the battlefields play Legionnaire and Vanguard.",
            ],
          },
          {
            heading: "Music for scenarios",
            icon: "book",
            items: [
              "Scenario designers choose tracks for loading, for play, for war and for battle from the community hub's music.",
              "A track you already have is never downloaded twice.",
            ],
          },
          {
            heading: "Yours to control",
            icon: "gear",
            items: [
              "Settings show what is playing and who made it.",
              "Sound effects, the vault door's among them, can be turned off.",
            ],
          },
        ],
        button: "Play on",
      },
    ],
  },
];

// Newest first (an update of the same day keeps its place).
const newestFirst = (list) => Object.freeze(list
  .map((update, index) => ({ update, index }))
  .sort((a, b) => (a.update.date < b.update.date ? 1 : a.update.date > b.update.date ? -1 : a.index - b.index))
  .map(({ update }) => update));
// Every update, for the history.
export const UPDATES = newestFirst([...RELEASES, ...NEW_UPDATES, ...PAST_UPDATES]);
// The updates a device may be shown behind the door: those written as notices, never the history from before
// notices existed (notesPast.js). "make sure people ONLY see the update popup things for the updates that are
// actually being added (plus the music one), not for every update in the history" (the owner, 2026-10-16).
export const NOTICE_UPDATES = newestFirst([...RELEASES, ...NEW_UPDATES]);
