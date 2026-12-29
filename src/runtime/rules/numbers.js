/*! Open Historia — the numbers the game keeps to, his to change © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The rules that aren't told to the AI but worked out by the code: how many, how often, how long. They stand on the Rules & AI page beside the others
// (GameUI/BuiltInRules.jsx), and what a scenario makes of one is kept with them (world.builtInRules, builtIn.js), as a number. Deleted, there is no such
// limit. Left alone, each is what it always was. Pure.
import { GALAXY_DIALS, RESEARCH, TREE_DIALS, WORK_DIALS } from "../space/age/dials.js";
import { changesOf } from "./builtIn.js";
import { globalTurn } from "./locks.js";

export const NUMBERS = Object.freeze([
  { id: "n-asks", usual: 2, text: "At most {n} things a month wait for your answer: requests, offers, crises. The rest is told as news." },
  { id: "n-steps", usual: 3, text: "About {n} people in your life move a step towards what they want in a month." },
  { id: "n-left", usual: 35, text: "A bar on your You screen that nothing has built for {n} days loses a point a week, never under where it began." },
  { id: "n-say", usual: 60, none: 0, text: "A leader does what you ask once your say in their country is {n} of 100, or when they owe you one." },
  { id: "n-cash", usual: 1, only: true, text: "The black market takes cash only." },
  { id: "n-projects", usual: 4, text: "A time skip opens at most {n} new projects for the other countries." },
  { id: "n-projects-each", usual: 3, text: "Each of the other countries has at most {n} projects open at once." },
  { id: "n-sunderer", usual: 1, only: true, text: "The Sunderer, the satellite that destroys planets, can be built. Only you can have one, and it can't destroy the Earth." },
  { id: "n-sunderer-price", usual: 1, none: 0, text: "The price of the Sunderer, in years of what space brings you: {n}. A year counts as £100 billion at least." },
  { id: "n-sunderer-build", usual: 4, none: 0, text: "The Sunderer takes {n} years to build." },
  { id: "n-sunderer-aim", usual: 6, none: 0, text: "The Sunderer destroys a planet {n} months after you aim it." },
  { id: "n-sunderer-out", usual: 1, only: true, text: "Everybody gets out of a planet before the Sunderer destroys it. Without this, those who live there die with it. You always come home." },
  { id: "n-sunderer-fuel", usual: 1, none: 0, text: "Destroying a planet with the Sunderer costs as much fuel as space brings you in {n} months." },
  { id: "n-sunderer-regions", usual: 7, none: 0, text: "You need {n} regions of the galaxy to build the Sunderer." },
  { id: "n-sunderer-mood", usual: 25, none: 0, text: "For each planet the Sunderer destroys, people in space who want something of their own like you {n} points less, out of 100." },
  { id: "n-moon", usual: 1, only: true, text: "The Errant Moon, the moon you fly, can be built. Only you can have one." },
  { id: "n-moon-one", usual: 1, only: true, text: "There is only ever one Errant Moon. Without this you can build more, one at a star." },
  { id: "n-moon-price", usual: 2, none: 0, text: "The price of the Errant Moon, in years of what space brings you: {n}. A year counts as £100 billion at least." },
  { id: "n-moon-build", usual: 6, none: 0, text: "The Errant Moon takes {n} years to build." },
  { id: "n-moon-room", usual: 1, text: "The Errant Moon has room for this many billion people: {n}." },
  { id: "n-moon-regions", usual: 10, none: 0, text: "You need {n} regions of the galaxy to build the Errant Moon." },
  { id: "n-own-ship-price", usual: 50, none: 0, text: "Each ship you buy to fly yourself costs £{n} million." },
  { id: "n-own-ship-needs", usual: 1, only: true, text: "To buy a ship you fly yourself you need Life Support and a launch site of your own." },
  { id: "n-moon-war", usual: 500, none: 0, text: "In a war on the Earth, the Errant Moon counts as {n} Cruisers while it is at the Sun." },
  { id: "n-rookery", usual: 1, only: true, text: "The Rookery, the carrier full of robot craft, can be built. Only you can have one." },
  { id: "n-rookery-price", usual: 0.25, part: true, none: 0, text: "The price of the Rookery, in years of what space brings you: {n}. A year counts as £100 billion at least." },
  { id: "n-rookery-build", usual: 2, none: 0, text: "The Rookery takes {n} years to build." },
  { id: "n-rookery-war", usual: 200, none: 0, text: "The Rookery counts as {n} Cruisers: in a war on the Earth while it is at the Sun, and against pirates wherever it stands." },
  { id: "n-winter", usual: 1, only: true, text: "The Long Winter, the shade that freezes a planet, can be built. Only you can have one, and it can't hang before the Earth. A planet has one before it at most." },
  { id: "n-winter-price", usual: 25, none: 0, text: "The price of the Long Winter, in billions of pounds: {n}." },
  { id: "n-winter-build", usual: 1, none: 0, text: "The Long Winter takes {n} years to build." },
  { id: "n-legion", usual: 1, only: true, text: "The Falling Legion, the robot soldiers dropped from orbit, can be built. Only you can have one." },
  { id: "n-legion-price", usual: 30, none: 0, text: "The price of the Falling Legion, in billions of pounds: {n}." },
  { id: "n-legion-build", usual: 1, none: 0, text: "The Falling Legion takes {n} years to build." },
  { id: "n-legion-soldiers", usual: 1000000, none: 0, high: 99999999, text: "The Falling Legion counts for {n} soldiers in the war you drop it into. It is dropped from the Sun, on a country in a war whose fighting the game works out, and comes back up when that is over." },
  { id: "n-comets", usual: 1, only: true, text: "The Comet Rain, the tugs that steer comets, can be built. Only you can have one, and it can't be sent down on the Earth. One at a time works on a planet." },
  { id: "n-comets-price", usual: 10, none: 0, text: "The price of the Comet Rain, in billions of pounds: {n}." },
  { id: "n-comets-build", usual: 1, none: 0, text: "The Comet Rain takes {n} years to build." },
  { id: "n-comets-months", usual: 12, none: 1, text: "The Comet Rain fills a planet with water in {n} months. With the last comets it has air and warmth enough for rain." },
  { id: "n-stone", usual: 1, only: true, text: "The Long Stone, the mountain of metal, can be built. Only you can have one, it can't be thrown at the Earth, and throwing it uses it up. One at a time goes to a region." },
  { id: "n-stone-price", usual: 20, none: 0, text: "The price of the Long Stone, in billions of pounds: {n}." },
  { id: "n-stone-build", usual: 1, none: 0, text: "The Long Stone takes {n} years to build." },
  { id: "n-stone-months", usual: 1, none: 1, text: "The Long Stone comes down {n} months after you throw it." },
  { id: "n-stone-out", usual: 1, only: true, text: "Everybody gets out of a region before the Long Stone strikes it. Without this, those who live there die. You always come home." },
  { id: "n-flare", usual: 1, only: true, text: "The Flare Hook, which pulls fire out of a star, can be built. Only you can have one. It burns the pirates at its star, and what they have in store is yours." },
  { id: "n-flare-price", usual: 0.25, part: true, none: 0, text: "The price of the Flare Hook, in years of what space brings you: {n}. A year counts as £100 billion at least." },
  { id: "n-flare-build", usual: 1, none: 0, text: "The Flare Hook takes {n} years to build." },
  { id: "n-dark", usual: 1, only: true, text: "The Listening Dark, the black dish that hears pirates, can be built. Only you can have one." },
  { id: "n-dark-price", usual: 15, none: 0, text: "The price of the Listening Dark, in billions of pounds: {n}." },
  { id: "n-dark-build", usual: 1, none: 0, text: "The Listening Dark takes {n} years to build." },
  { id: "n-dark-months", usual: 1, none: 0, text: "The Listening Dark hears of a raid {n} months before it comes." },
  { id: "n-thief", usual: 1, only: true, text: "The Core Thief, which draws out the heart of a planet, can be built. Only you can have one, and it can't be used on the Earth. A planet without its heart can't be made green again, not by the Comet Rain either." },
  { id: "n-thief-price", usual: 0.5, part: true, none: 0, text: "The price of the Core Thief, in years of what space brings you: {n}. A year counts as £100 billion at least." },
  { id: "n-thief-build", usual: 2, none: 0, text: "The Core Thief takes {n} years to build." },
  { id: "n-thief-months", usual: 6, none: 1, text: "The Core Thief takes {n} months to draw out a planet's heart." },
  { id: "n-thief-years", usual: 100, none: 0, text: "The heart of a planet gives as much metal as all your colonies use in {n} years." },
  { id: "n-shore", usual: 1, only: true, text: "The Mirror Shore, the shell round a star, can be built. Only you can have one, and it stays at the star it was built round. There is one round a star at most." },
  { id: "n-shore-price", usual: 0.5, part: true, none: 0, text: "The price of the Mirror Shore, in years of what space brings you: {n}. A year counts as £100 billion at least." },
  { id: "n-shore-build", usual: 2, none: 0, text: "The Mirror Shore takes {n} years to build." },
  { id: "n-seed", usual: 1, only: true, text: "The Black Seed, which folds a star into a black hole, can be built. Only you can have one, it can't be used on the Sun, and using it uses it up." },
  { id: "n-seed-price", usual: 2, none: 0, text: "The price of the Black Seed, in years of what space brings you: {n}. A year counts as £100 billion at least." },
  { id: "n-seed-build", usual: 5, none: 0, text: "The Black Seed takes {n} years to build." },
  { id: "n-seed-regions", usual: 16, none: 0, text: "You need {n} regions of the galaxy to build the Black Seed." },
  { id: "n-ship-starts", usual: 50, none: 100, text: "With a Main drive, the ship you fly is up to speed in {n}% of the usual time." },
  { id: "n-ship-turn", usual: 20, none: 0, text: "With a Cluster engine, the ship you fly turns {n}% quicker." },
  { id: "n-ship-speed", usual: 20, none: 0, text: "With a Long burner, the ship you fly is {n}% faster." },
  { id: "n-dome", usual: 1, only: true, text: "A dome of a colony of yours that loses its air gives nothing until it is mended. Mending takes as long as building there does, and costs nothing." },
  { id: "n-dome-shuts", usual: 60, none: 0, high: 100, text: "The passages of a dome shut once it has {n}% of its air left. Whoever is still inside is trapped." },
  { id: "n-dome-thin", usual: 35, none: 0, high: 100, text: "Nobody can breathe in a dome with less than {n}% of its air." },
  { id: "n-dome-dead", usual: 50, none: 0, high: 100, text: "Of the people who live under a dome that loses its air, {n} in 100 die." },
  { id: "n-dome-mood", usual: 25, none: 0, text: "Where the people of a colony speak for themselves, they like you {n} points less, out of 100, for each dome that lost its air by your hand." },
  { id: "n-shot-mood", usual: 5, none: 0, text: "Where the people of a colony speak for themselves, they like you {n} points less, out of 100, for each of them you kill." },
  { id: "n-rocket-wide", usual: 6, none: 0, text: "A rocket from a rocket launcher hits everybody within {n} metres of where it bursts, unless a wall stands between, and bursts the glass of a dome that near. It never hurts you." },
  { id: "n-rocket-harm", usual: 300, none: 0, text: "A rocket does {n} of harm in the middle and less the further off. Somebody has 100 of health, and a pane of a dome bursts at 100." },
  { id: "n-blade-harm", usual: 100, none: 0, text: "One sweep of a sword does {n} of harm to everybody within two and a half metres in front of you, unless a wall stands between, and to a pane of a dome that near. Somebody has 100 of health." },
  { id: "n-bodies", usual: 2, text: "A time skip founds at most {n} new government bodies by itself." },
  { id: "n-dev", usual: 1, only: true, text: "Dev mode can be switched on under Cheats, in Dev mode. While it is on, any superweapon can be put at any star, for nothing, and does what you tell it at once; the great works cost nothing and need nothing first; any ship can be built for nothing; what you build in Space is finished at once; ships and you yourself arrive the day you go; and land on the Atlas is free, and built on at once. You can also set your money and the date, find all research, and have a colony, a region of the galaxy or a home anywhere." },
]);
// The most of each thing there can be. Deleted, there is no most; a smaller number takes nothing away that is there already.
export const MOSTS = Object.freeze([
  { id: "m-ventures", usual: 60, text: "You can have at most {n} companies of the Ventures page." },
  { id: "m-openin", usual: 12, text: "A company can wait to open in at most {n} new countries at once." },
  { id: "m-businesses", usual: 100, text: "Your sheet holds at most {n} businesses." },
  { id: "m-directors", usual: 12, text: "A company has at most {n} directors." },
  { id: "m-deals", usual: 40, text: "The deals book holds at most {n} deals." },
  { id: "m-possessions", usual: 600, text: "You can own at most {n} possessions." },
  { id: "m-powers", usual: 60, text: "You can have at most {n} powers." },
  { id: "m-identities", usual: 30, text: "You can have at most {n} secret identities." },
  { id: "m-jobs", usual: 20, text: "Your sheet holds at most {n} jobs." },
  { id: "m-studies", usual: 20, text: "Your sheet holds at most {n} studies." },
  { id: "m-rivals", usual: 60, text: "The Blood Roll holds at most {n} rivals." },
  { id: "m-turf", usual: 60, text: "You can hold at most {n} boroughs." },
  { id: "m-people", usual: 1000, text: "Your People page holds at most {n} people." },
  { id: "m-wives", usual: 200, text: "You can have at most {n} wives." },
  { id: "m-girlfriends", usual: 200, text: "You can have at most {n} girlfriends." },
  { id: "m-lovers", usual: 600, text: "Your records hold at most {n} lovers." },
  { id: "m-children", usual: 400, text: "You can have at most {n} children." },
  { id: "m-family", usual: 1000, text: "The game keeps at most {n} grandchildren and others who come after them. Once there are that many, no more are born by themselves." },
  { id: "m-groups", usual: 12, text: "You can have at most {n} groups of your own." },
  { id: "m-ais", usual: 30, text: "You can have at most {n} AIs." },
  { id: "m-copies", usual: 100000, text: "There can be at most {n} copies of one AI." },
  { id: "m-robots", usual: 1000000, text: "You can have at most {n} robots of one kind." },
  { id: "m-formations", usual: 20, text: "You can have at most {n} formations." },
  { id: "m-laws", usual: 40, text: "A country has at most {n} laws in force." },
  { id: "m-research", usual: 30, text: "At most {n} things are researched at once." },
  { id: "m-plans", usual: 300, text: "Your diary holds at most {n} plans." },
  { id: "m-post", usual: 280, text: "A post of yours on Rostra has at most {n} letters." },
  { id: "m-cast", usual: 6, high: 10, text: "A scene in the scene maker has at most {n} people, and never more than 10." },
  { id: "m-parts", usual: 12, text: "Somebody in the scene maker has at most {n} ready parts, such as horns or wings." },
  { id: "m-drawn", usual: 60, text: "Somebody in the scene maker has at most {n} drawn parts." },
  { id: "m-moved", usual: 12, text: "Somebody in the scene maker has at most {n} copied body parts." },
  { id: "m-described", usual: 600, text: "A description you write of somebody in the scene maker has at most {n} letters." },
  { id: "m-maker", usual: 16000, text: "Your own rules for the scene maker have at most {n} letters." },
]);
// Plots on the Atlas (runtime/plots.js). Deleted, a price or a time is nothing, and what makes something smaller or slower no longer does.
export const PLOT_NUMBERS = Object.freeze([
  { id: "n-plot-floor", usual: 10, none: 0, text: "A square metre of floor costs {n}% of what a person there makes in a year." },
  { id: "n-plot-middle", usual: 100, none: 0, text: "In the middle of a city of a million or more it costs {n}% more. That falls to nothing at the city's edge, and is less in a smaller city." },
  { id: "n-plot-ground", usual: 25, none: 0, text: "A square metre of ground in a town costs {n}% of a square metre of floor." },
  { id: "n-plot-open", usual: 1, none: 0, text: "A square metre of farmland, woodland or other open country costs £{n} for every £1,000 a square metre of floor costs." },
  { id: "n-plot-country", usual: 2, none: 0, text: "Land has the price of open country from {n} hectares up, where next to nothing stands on it." },
  { id: "n-plot-city", usual: 25, none: 0, text: "The higher prices of a city reach {n} km from its middle where nine million people live in it, and less far in a smaller one." },
  { id: "n-plot-part", usual: 2, none: 0, text: "You can buy a part of a plot that is larger than {n} hectares." },
  { id: "n-plot-tallest", usual: 1000, none: Infinity, high: 99999999, text: "A building on a plot has at most {n} floors." },
  { id: "n-plot-build", usual: 77, none: 0, text: "Building a square metre costs {n} thousandths of what a person there makes in a year." },
  { id: "n-plot-cover", usual: 60, none: 100, text: "New buildings cover {n}% of a plot." },
  { id: "n-plot-home", usual: 95, none: 1, text: "There is one home for every {n} square metres of new floor." },
  { id: "n-plot-months", usual: 6, none: 0, text: "Building takes {n} months, and more for the size of it." },
  { id: "n-plot-more", usual: 50, none: 0, text: "Building takes another month for every {n} homes, or offices of the same size." },
  { id: "n-plot-usable", usual: 80, none: 100, text: "{n}% of new floor can be sold or let. The rest is stairs and halls." },
  { id: "n-plot-rent", usual: 4, none: 0, text: "What stands on your plots brings {n}% of its worth in rent a year." },
]);
// Religions (runtime/religions): what a deleted one is, `none`, is that nothing of it happens. `part`: it may be a part of a whole one.
const part = (id, usual, text, more = {}) => ({ id, usual, text, part: true, none: 0, high: 100, ...more }), never = { none: Infinity };
export const RELIGION = Object.freeze([
  part("r-pace", 100, "Religions change by themselves on the 1st of each month, at {n} of 100 of the pace each country's really changed from 2010 to 2020.", { high: 1000 }),
  part("r-slows", 20, "That pace is half as fast after {n} years. Deleted, it never slows.", { high: 1000 }),
  part("r-small", 0.02, "A small push moves {n}% of a country's people to a religion, or away from it."),
  part("r-medium", 0.1, "A medium push moves {n}% of a country's people."),
  part("r-large", 0.4, "A large push moves {n}% of a country's people."),
  part("r-huge", 1.5, "A huge push moves {n}% of a country's people."),
  part("r-start", 500, "A religion begun in a new place has {n} followers there at first.", { high: 99999999 }),
  part("r-known", 100, "And {n} more for each point you are known by.", { high: 99999999 }),
  part("r-grows", 50, "A religion you founded grows on the 1st of each month at {n} of 100 of the speed of your movements: faster the better you are known, and where people are unhappy with their government.", { high: 1000 }),
  part("r-full", 3, "It grows half as fast where {n}% of a place follow it, and slower still where more do. Deleted, it never slows."),
  part("r-cult", 30, "A religion that was a cult first keeps a cult's speed while it is small: about {n}% a month, less the bigger it is in a place, and faster where people lost the last vote. Deleted, it grows as any other religion."),
  part("r-cultto", 25, "It does so until {n}% of a place follow it, and grows as any other religion from there. Deleted, there is no such point.", { none: 100 }),
  part("r-next", 4000, "From {n} followers in a region it reaches the regions next door.", { ...never, high: 99999999 }),
  part("r-carries", 2, "Each month {n} new followers next door for every 100 there."),
  part("r-worship", 500000, "A place of worship costs £{n}.", { high: 99999999 }),
  part("r-brings", 1000, "A place of worship brings in 1 in {n} of that region's people.", { ...never, high: 99999999 }),
  part("r-vote1", 0.5, "A religion that takes a side in a vote is worth {n} points where few follow it."),
  part("r-from2", 3, "From {n}% of the country's people it is worth more:", never),
  part("r-vote2", 1, "{n} points."),
  part("r-from3", 12, "From {n}% of the country's people it is worth more again:", never),
  part("r-vote3", 2, "{n} points there."),
  part("r-from4", 30, "From {n}% of the country's people it is worth the most:", never),
  part("r-vote4", 4, "{n} points at the most."),
  part("r-say1from", 0.3, "Followers of a religion you founded add to your say in a country from {n}% of its people:", never),
  part("r-say1", 3, "{n} of 100."),
  part("r-say2from", 3, "They add more from {n}% of its people:", never),
  part("r-say2", 6, "{n} of 100 there."),
  part("r-say3from", 12, "They add more again from {n}% of its people:", never),
  part("r-say3", 10, "{n} of 100 from there on."),
  part("r-say4from", 30, "They add the most from {n}% of its people:", never),
  part("r-say4", 15, "{n} of 100 at the most."),
  part("r-ban", 10, "Where a religion half the country or more follows is banned, the leader's support and the country's unity are each {n} of 100 lower until it is lifted. For smaller ones it is less, in proportion."),
  part("r-gives", 2, "Followers of a religion you founded give £{n} a month each where people earn what they do in Britain, and less where they earn less.", { high: 1000 }),
  part("r-climb", 5, "In a religion that was a cult, 1 in {n} of its followers climbs from each of the cult's ranks to the next. Deleted, nobody climbs.", { ...never, high: 99999999 }),
  part("r-rank", 5, "Those who climb give {n} times what the rank below gives. Deleted, every rank gives the same.", { none: 1, high: 1000 }),
  part("r-known1", 0.5, "A country recognises a religion that was a cult by itself, on the 1st of a month, once {n}% of its people follow it:", never),
  part("r-known2", 1, "{n}% where another religion is official.", never),
  part("r-known3", 3, "{n}% in France, in Germany and where the law controls religion. A country your say is high enough in recognises it when you ask, and one that has banned it only after the ban is lifted.", never),
  part("r-relief", 25, "Where a country recognises it, its followers there give {n}% more.", { high: 1000 }),
  part("r-fight", 200, "1 in {n} of its followers in a country come to fight if you call them to a war there.", { ...never, high: 99999999 }),
  part("r-peace", 30, "A religion with {n}% or more of the people on both sides of a war can call for peace.", never),
  part("r-calm", 90, "Both sides fight one step less hard for {n} days after each call.", { high: 9999 }),
  part("r-colony", 30, "Where {n}% or more of a colony follow a religion you founded, they think better of you:", never),
  part("r-mood", 10, "{n} of 100 better."),
]);
// Those he can talk to in a colony of his (runtime/talk/).
export const COLONY_PEOPLE = Object.freeze([
  part("t-down", 5, "Talked into it, a dealer in a colony of yours comes down {n}% on everything, once a day at most."),
  part("t-down-most", 15, "A dealer in a colony of yours comes down {n}% at most.", { none: 100 }),
  part("t-dealer-years", 40, "The same dealer works in a colony of yours for {n} years, and then somebody else.", { ...never, high: 1000 }),
  part("t-dealer-new", 3, "When a dealer in a colony of yours has died, a new one turns up after {n} months. Deleted, nobody does.", { ...never, high: 1000 }),
]);
// What he does in one part of the game and what it does in another: his name (growing.js), a demand (takeover.js) and votes (votes.js). A deleted one is that nothing of it happens.
export const LINKS = Object.freeze([
  part("l-country", 20, "Coming to lead a country makes you known: {n} Fame."),
  part("l-war", 10, "Winning a war of your own, or of a country you lead: {n} Fame."),
  part("l-customers", 5, "Your companies passing 1 million, 10 million, 100 million and 1 billion customers together: {n} Fame each time."),
  part("l-founded", 5, "Founding a religion: {n} Fame."),
  part("l-followers", 5, "Your religions passing 1 million, 10 million, 100 million and 1 billion followers together: {n} Fame each time."),
  part("l-found", 1, "A big discovery, of tier 4 or higher: {n} Fame for each tier it has."),
  { id: "l-stays", usual: 1, only: true, text: "Your Fame doesn't fade while you lead a country, or while a million people are your customers or follow a religion of yours." },
  part("l-streets", 4, "When you demand a country, 1 in {n} followers of your religions there comes out into the streets for you.", { ...never, high: 99999999 }),
  part("l-men", 10, "When you demand a country, the men of your boroughs there count among your robots and guards, each as {n} soldiers: they are inside already.", { high: 1000 }),
  part("l-borough", 1, "What you do in a vote counts {n}% more for each borough you hold in that country."),
  part("l-seat", 50, "What you do in a race for a seat in a borough you hold counts {n}% more.", { high: 1000 }),
]);
// What he does in a vote from its card (stepIn.js). A deleted one is that nothing is done that way.
export const STEP_IN = Object.freeze([
  part("v-point", 5, "£{n} million spent on a side in a vote of the country moves it 1 point out of 100. Deleted, money moves nobody.", never),
  part("v-mp", 1, "£{n} million changes the mind of 1 MP in a vote of Parliament. Deleted, money changes none.", never),
  part("v-firm", 0.5, "A company of yours that speaks up for a side, once a vote, moves it {n} points."),
  part("v-firm1", 1, "With 1 million customers in that country it moves it {n} points."),
  part("v-firm2", 2, "With 10 million customers there it moves it {n} points."),
  part("v-firm3", 4, "With 100 million customers there it moves it {n} points."),
  { id: "v-politicians", usual: 1, only: true, text: "Politicians of yours who sit in its parliament vote as you ask, once a vote." },
  { id: "v-force", usual: 1, only: true, text: "With as much behind you as it takes to demand a country, you can order how a vote there goes. If you lead it, you decide." },
]);
// Those who matter in space: his admirals and governors (space/age/names.js).
const much = (id, usual, text, more = {}) => ({ id, usual, text, none: 0, high: 100, ...more });
export const PEOPLE_ALOFT = Object.freeze([
  much("p-most", 8, "At most {n} admirals and governors of yours have loyalty, renown and a wish of their own at once.", never),
  much("p-apart", 1, "Years between two new ones: {n}."),
  much("p-turn", 62, "A fleet that waits for a leader comes first: {n} days after you were asked about it, a governor may come instead."),
  much("p-good", 15, "An admiral does the one thing they are good at {n}% better."),
  much("p-stops", 75, "Admirals, and governors who aren't in your People, retire at {n}.", never),
  part("p-month", 0.5, "An admiral grows {n} more loyal to you on the 1st of each month:"),
  much("p-till", 85, "until their loyalty is {n} of 100.", { none: 100 }),
  much("p-asks", 3, "Each of them asks you for what they want every {n} years. Deleted, they never ask.", never),
  much("p-give", 12, "Their loyalty goes up by {n} when you give it."),
  much("p-trade", 5, "It goes up by {n} when you want something back for it."),
  much("p-no", 8, "It goes down by {n} when you say no."),
  much("p-back", 3, "What you get back when you trade: {n}% more done of what you are researching in space."),
  much("p-money", 5, "Somebody who wants money asks for £{n} million, and somebody who wants to retire stays for as much."),
  much("p-home", 10, "Somebody who wants the best for their home asks for £{n} million for it."),
  much("p-star", 10, "The admiral of the first ship at a star gains {n} renown."),
  much("p-colony", 8, "The admiral who brings the first people to a new colony gains {n} renown."),
  much("p-pirates", 8, "The admiral who takes a pirate base gains {n} renown."),
  much("p-world", 6, "A governor gains {n} renown each time their world turns greener."),
  much("p-city", 5, "A governor gains {n} renown each time a colony of theirs grows from one size to the next."),
]);
// His legend: great days, monuments and holidays (space/age/legend.js).
export const LEGEND_NUMBERS = Object.freeze([
  much("l-stone", 10, "A monument costs £{n} million. Each great day has one.", { high: 99999999 }),
  much("l-renown", 12, "Somebody a monument is of gains {n} renown:"),
  much("l-loyal", 8, "and their loyalty goes up by {n}."),
  much("l-you", 6, "A monument to you adds {n} to your own renown:"),
  much("l-forgot", 6, "and the loyalty of whoever did the work goes down by {n}."),
  much("l-first", 20, "Your renown in space begins at {n}."),
  much("l-each", 2, "Each great day adds {n} to it. The loss of a colony adds nothing."),
  much("l-people", 5, "People you put up a monument to like you {n} of 100 better:"),
  much("l-years", 10, "for {n} years.", { ...never, high: 1000 }),
  much("l-day", 3, "A holiday makes those who keep it like you {n} of 100 better."),
  much("l-days", 9, "All their holidays together make it {n} of 100 at most.", never),
]);
// Somebody up there who wants his job (space/age/stands.js).
export const STAND_NUMBERS = Object.freeze([
  much("j-year", 1, "Somebody better known than you who wants your job says so {n} years before they stand against you. Deleted, nobody ever does.", never),
  much("j-under", 50, "Anybody else better known than you comes to want it once their loyalty is under {n}."),
  much("j-again", 10, "The same person doesn't stand against you again for {n} years. Deleted, never.", never),
  much("j-second", 15, "Somebody you make your second never wants your job again, and their loyalty goes up by {n}."),
  much("j-away", 10, "Somebody you send to a far star is back in {n} years. Deleted, never.", never),
  much("j-found", 10, "Where every star has been seen, they bring back {n}% more done of all you are researching in space."),
  much("j-built", 10, "Each colony chooses between you and them. For you: that you gave them their home, {n}."),
  much("j-visit", 15, "That you came to see them since: {n}. Holidays and monuments count as they do under Your legend in space."),
  much("j-mood", 2, "What they think of you, where they speak for themselves: 1 for every {n} points over 50, or against you under it.", never),
  much("j-known", 12, "Whoever is better known gains 1 for each point of renown between you, {n} at most."),
  much("j-governs", 20, "Against you: that the other one governs them, {n}."),
  much("j-home", 10, "That it is the other one's home: {n}."),
  much("j-first", 10, "That the other one brought the first people there: {n}."),
  much("j-far", 8, "That they live round another star: {n}."),
  much("j-hungry", 15, "That they go hungry: {n}."),
  much("j-sure", 5, "They stand with one of you once it comes to {n} or more. Those who can't decide stay with you."),
]);
// The crew of a ship (space/age/crew.js, crewed.js).
export const SHIP_CREW = Object.freeze([
  much("s-turn", 20, "A pilot of skill 100 turns your ship {n}% quicker, one of skill 50 half of that."),
  much("s-aim", 25, "A gunner makes its shots do {n}% more harm, by their skill in the same way."),
  much("s-mend", 100, "An engineer mends it {n}% quicker.", { high: 1000 }),
  much("s-heal", 100, "A doctor has the hurt well {n}% quicker.", { high: 1000 }),
  much("s-next", 50, "Where several do one job, the best counts in full, and each after them {n}% of what the one before counted."),
  part("s-fight", 4, "Skill goes from 0 to 100. A fight teaches {n}, less the better they are already:"),
  part("s-job", 2, "a finished job teaches {n},"),
  part("s-month", 1, "and a month aboard {n}."),
  much("s-begins", 50, "What somebody new thinks of you begins at {n} of 100."),
  much("s-likes", 6, "It goes up by {n} each time you do one of the two things they like,"),
  much("s-hates", 12, "and down by {n} each time you do the one they can't stand."),
  much("s-won", 2, "A fight you win adds {n},"),
  much("s-lost", 3, "and one you don't win takes {n}."),
  much("s-hurt", 5, "Getting hurt takes {n},"),
  much("s-died", 8, "and the death of somebody aboard {n}."),
  much("s-paid", 1, "Wages are paid on the 1st of each month. A month's wages add {n},"),
  much("s-content", 60, "until they think {n} of 100 of you.", { none: 100 }),
  much("s-unpaid", 15, "Where you haven't the money for them, it goes down by {n}."),
  much("s-safe", 20, "The ship is hit from 0 to 100 hard. A hit of {n} or less hurts nobody; a harder one can hurt whoever works in that part."),
  much("s-risk", 50, "Nobody dies of a first wound. If the ship is hit again before they are well, somebody whose wound is 100 dies {n} times in 100, one of 50 half as often."),
  much("s-doctor", 70, "A doctor of skill 100 saves {n} of 100 of them."),
  much("s-heals", 25, "Wounds go from 0 to 100, and get {n} better each month without a doctor."),
  much("s-turns", 20, "Somebody who thinks 0 of you turns on you {n} times in 100 each month. At 25 it is under half of that, at 50 one eighth, at 75 one in 64, and at 100 never."),
  much("s-robs", 5, "Some of those who go take {n}% of your money with them."),
]);
// Battles in space (space/age/battles.js, bands.js): how one is flown, what comes of it, and how strong pirates are.
export const SPACE_BATTLES = Object.freeze([
  part("b-shots", 2.2, "In a battle you fly yourself, your own shots do {n} times the harm that the same guns do on any other ship.", { none: 1 }),
  part("b-beam", 25, "A great beam does {n}% of its harm to the ship you fly.", never),
  part("b-aim", 15, "Your shots go after what you aim at, even when you are {n} thousandths beside it."),
  part("b-mends", 4, "Your shield comes back once nobody has hit you for {n} seconds."),
  part("b-waits", 3, "Nobody shoots in the first {n} seconds of a battle."),
  part("b-power", 50, "Power put into engines, guns or shield makes that one {n}% stronger:"),
  part("b-less", 15, "and the other two {n}% weaker."),
  part("b-bastion", 35, "Your ships that are near you shoot {n}% faster while you fly a Bastion."),
  part("b-fighters", 3, "Each Cruiser of yours brings {n} fighters to a battle.", { high: 20 }),
  part("b-lances", 50, "Once you have Star Lances, the guns of your fleet do {n}% more harm."),
  part("b-shields", 50, "Once you have Shields, the shields of your ships hold {n}% more."),
  part("b-luck", 10, "Where you aren't there yourself the stronger side wins. Luck makes yours up to {n}% stronger or weaker."),
  part("b-mended", 30, "A warship of yours that is beaten is back in its fleet after {n} days.", { high: 9999 }),
  part("b-lets", 50, "With your own ship down you wake at the nearest place that lets you in: your own, or one of somebody who thinks {n} of 100 of you. Nothing is lost but what was in its hold.", { none: 0 }),
  part("b-left", 2, "What is left of the ships you bring down is worth £{n} million for each point of their strength. A raider is 1, a gunboat 5, a warship 11, a flagship 40, and a Cruiser of yours 24.", { high: 99999 }),
  much("b-alarm", 1, "You are warned a month before pirates come for a road that nobody guards, and time stops for it. Deleted, you never are.", { only: true }),
  part("b-raid", 8, "Pirates begin with a strength of {n}.", { high: 9999 }),
  part("b-year", 1, "Each year they are left alone adds {n} to it.", { high: 9999 }),
  part("b-more", 8, "Those who come after a base of theirs is taken have {n} more for each one you took.", { high: 9999 }),
  part("b-far", 30, "Those in the regions of the galaxy have {n} more.", { high: 9999 }),
  part("b-base", 50, "They are {n}% stronger at their base.", { high: 9999 }),
  part("b-hunted", 2, "A ship you are paid to bring down is a gunboat, with {n} small ships beside it.", { none: 0, high: 99 }),
  part("b-hurt", 12, "Ships of theirs that you brought down are missing for {n} months."),
]);
// Rare goods in space (runtime/space/age/wares.js). A deleted one is that nothing of it happens.
export const SPACE_GOODS = Object.freeze([
  part("g-seeds-green", 1, "Loads of living seeds a world you have made green gives on the 1st of each month: {n}."),
  part("g-seeds-earth", 3, "Loads a world you have made a second Earth gives instead: {n}."),
  part("g-seeds-days", 30, "A load sown on a world you are making green does {n} days of the work there at once.", { high: 99999999 }),
  part("g-crystals-cost", 50, "Crystal works beside a black hole cost £{n} billion.", { high: 99999999 }),
  part("g-crystals-each", 1, "Loads of crystals that works beside a black hole grow for the 1st of each month: {n}."),
  part("g-crystals-great", 5, "Loads they grow beside the great black hole in the middle of the galaxy: {n}."),
  part("g-crystals-days", 10, "A load of crystals does {n} days of research at once, in everything you have under way.", { high: 99999999 }),
  part("g-charts-cost", 10, "The first star chart you buy costs £{n} billion.", { high: 99999999 }),
  part("g-charts-more", 5, "Each one after it costs £{n} billion more.", { high: 99999999 }),
  part("g-relics-stars", 6, "1 in {n} of the far stars has a world with alien relics.", { ...never, high: 99999999 }),
  part("g-relics-months", 3, "People of yours on a world with alien relics dig one up every {n} months."),
  part("g-relics-price", 5, "A relic is worth about £{n} billion: from half of that to twice as much.", { high: 99999999 }),
  part("g-relics-bids", 3, "Museums and collectors who bid for a relic each month: {n}."),
  part("g-relics-spread", 20, "What they bid is up to {n}% more or less than it is worth."),
  part("g-lux-from", 10000, "A world makes its own luxury once {n} people of yours live there.", { ...never, high: 99999999 }),
  part("g-lux-city", 1000000, "Cities of {n} people and more want the luxuries of your other worlds.", { ...never, high: 99999999 }),
  part("g-lux-more", 2, "Each of those luxuries brings {n}% more people moving there."),
  part("g-feast-loads", 10000, "A load of feast food takes {n} loads of spare food to make. Deleted, none can be made.", { high: 99999999 }),
  part("g-feast-mood", 10, "People who want something of their own think {n} of 100 better of you for each load of feast food."),
  part("g-fuel-loads", 10000, "A load of starlight fuel takes {n} loads of spare fuel to make. Deleted, none can be made.", { high: 99999999 }),
  part("g-fuel-each", 1, "Loads of starlight fuel a country that buys it takes on the 1st of each month: {n}."),
  part("g-fuel-price", 2, "It pays £{n} billion a month for it.", { high: 99999999 }),
  part("g-fuel-need", 14, "It needs you {n} points more while it gets it."),
]);
// The climb to the stars (runtime/space/age/deeds.js, tree.js, galaxy.js and works.js; the usual ones that dials.js has are read from there).
const whole = (id, usual, text) => ({ id, usual, text, none: 0, high: 99999999 }), LEVELS = [3, 4, 5, 6, 7, 8, 9, 10];
export const SPACE_CLIMB = Object.freeze([
  whole("c-antimatter", 2, "The Antimatter Engine can begin once people of yours live on {n} worlds. Deleted, it needs none."),
  whole("c-antimatter-people", 1000, "A world counts for that once {n} people live on it."),
  whole("c-warp1", 50000, "Warp One can begin once a colony of yours has {n} people."),
  whole("c-warp2", 3, "Warp Two can begin once your people live at {n} stars besides the Sun."),
  whole("c-wormhole", 5, "The First Wormhole can begin once your people live at {n} stars besides the Sun."),
  whole("c-warp3", 8, "Warp Three can begin once your people live at {n} stars besides the Sun."),
  whole("c-far", 12, "The Far Door can begin once your people live at {n} stars besides the Sun."),
  whole("c-second", 1, "Worlds you have made green before Second Earths can begin: {n}."),
  whole("c-worldmaker", 3, "Worlds you have made green before Worldmaker can begin: {n}."),
  whole("c-seeds", 10, "City Seeds can begin once a world of yours has {n} million people."),
  whole("c-worldships", 1000, "Worldships can begin once a world of yours has {n} million people."),
  whole("c-gates", 1, "Regions of the galaxy you need before Star Gates can begin: {n}."),
  whole("c-seedships", 1, "Regions of the galaxy you need before Seed Ships can begin: {n}."),
  whole("c-thousand", 10, "Regions of the galaxy you need before A Thousand Doors can begin: {n}."),
  whole("c-region", 5, "Your first region of the galaxy begins once your people live at {n} stars besides the Sun. Deleted, it begins with the first."),
  whole("c-door", GALAXY_DIALS.door / 1e9, "Opening a region costs £{n} billion, times the square of how many regions you will then have."),
  ...LEVELS.map((level) => whole(`c-least-${level}`, RESEARCH.least[level - 1], `A discovery of level ${level} takes at least about {n} days, whatever you spend. Some lines take a little longer, and some less.`)),
  ...LEVELS.filter((level) => level > 4).map((level) => whole(`c-days-${level}`, TREE_DIALS.days[level - 1], `Research in a space discovery of level ${level}: {n} days for one plain researcher. Your minds, machines and laboratories do many days in one.`)),
  ...WORK_DIALS.steps.map(({ regions, works }, step) => whole(`c-works-${step}`, regions, `Regions you need for the great works that ${works ? `take ${works} finished before them` : "come first"}: {n}.`)),
]);
// The exotic worlds (runtime/space/age/exoticGifts.js). A deleted one is that nothing of it happens.
export const SPACE_EXOTIC = Object.freeze([
  part("x-eye-food", 3, "Farms on an eye world make {n} times as much food."),
  part("x-eye-come", 100, "{n}% more people want to move to an eye world.", { high: 99999999 }),
  part("x-diamond-each", 100, "Every Mine on a diamond world also digs diamonds worth £{n} million a month.", { high: 99999999 }),
  part("x-living-seeds", 1, "Loads of living seeds a world with living light gives you on the 1st of each month, once people of yours live there: {n}."),
  part("x-broken-metal", 2, "Mines on a broken world dig {n} times as much metal."),
  part("x-broken-build", 50, "Building on a broken world costs {n}% less.", { high: 100 }),
  part("x-aurora-power", 100, "Once people of yours live on an aurora world, everything round its star gets {n}% of the power it is short of.", { high: 100 }),
  part("x-tail-fuel", 100, "Once people of yours live at a boiling giant, fleets that call at its star get {n}% of their fuel for nothing.", { high: 100 }),
  part("x-vast-ships", 3, "A giant with vast rings has docks, so no Shipyard is needed there. Ships are built there {n} times as fast."),
]);
// Those who aren't of the Earth: the first signs of them and the first visit (runtime/space/age/meetings.js), and what they think of him (others.js).
export const SPACE_OTHERS = Object.freeze([
  part("o-relic", 1000, "The first town of yours off the Earth with {n} people finds a thing nobody on the Earth could have made. Without it none of the other signs come either.", { ...never, high: 99999999 }),
  part("o-ship", 50000, "Once a place of yours off the Earth has {n} people, a white ship comes and watches. Without it nobody comes to visit either.", { ...never, high: 99999999 }),
  part("o-signal", 0, "Nobody can read a signal that reaches your ships {n} months after you have the Antimatter Engine. Without it no ship comes, and nobody comes to visit.", never),
  part("o-apart", 6, "At least {n} months lie between two of the first signs of somebody else out there."),
  part("o-liss-home", 1, "If a ship of yours comes to the star of the Liss before they visit you, you meet them there {n} days later, or on the same day if you come yourself, and none of the other signs come any more. Deleted, only they can come to you.", never),
  part("o-waited", 5, "Letting the white ship watch makes the Liss think {n} of 100 better of you."),
  part("o-guns", 15, "Raising your guns at it makes them think {n} of 100 worse of you."),
  part("o-remembered", 20, "They remember either for {n} years."),
  part("o-liss-start", 55, "The Liss begin by thinking {n} of 100 of you."),
  part("o-liss-trade", 12, "Without a treaty the Liss come to trade every {n} months. Deleted, they always will."),
  part("o-liss-trade-treaty", 6, "With one they come every {n} months. Deleted, they always will."),
  part("o-liss-trade-months", 6, "They bring as much as your people out there need in {n} months."),
  part("o-liss-trade-least", 20, "They never bring fewer than {n} loads.", { high: 99999999 }),
  part("o-liss-trade-for", 1.5, "They bring {n} loads for each one you give. Deleted, they ask nothing for them."),
  part("o-liss-trade-mood", 3, "Each trade makes them think {n} of 100 better of you."),
  part("o-liss-trade-years", 5, "They remember a trade for {n} years."),
  part("o-liss-gift", 500, "A present for them costs £{n} million.", { high: 99999999 }),
  part("o-liss-gift-region", 500, "It costs £{n} million more for each region of the galaxy you hold.", { high: 99999999 }),
  part("o-liss-gift-every", 12, "You can give them one every {n} months. Deleted, you always can."),
  part("o-liss-gift-mood", 10, "Each present makes them think {n} of 100 better of you."),
  part("o-liss-gift-years", 5, "They remember a present for {n} years."),
  part("o-liss-treaty-regions", 1, "They sign a treaty with you once you hold this many regions of the galaxy: {n}."),
  part("o-liss-treaty-from", 60, "They sign one once they think {n} of 100 of you."),
  part("o-liss-treaty-mood", 5, "A treaty makes them think {n} of 100 better of you for as long as it stands."),
  part("o-liss-ended", 25, "Ending it makes them think {n} of 100 worse of you."),
  part("o-liss-ended-years", 20, "They remember that for {n} years."),
  part("o-liss-news", 1, "They tell you something about themselves {n} months after you first speak. Deleted, they never do.", never),
  part("o-liss-news-every", 12, "After that they tell you something more every {n} months. Deleted, that one thing is all.", never),
  // What lives on other worlds (runtime/space/age/lifeFound.js).
  part("o-life-orbit", 2, "The first ship of yours that comes to a star sees the {n} largest kinds of plants and animals on each of its worlds from orbit, but none under ice."),
  part("o-life-months", 3, "People of yours who live on a world of another star find another kind there every {n} months.", never),
  part("o-life-days", 1, "Each new kind does {n} days of research at once, in everything you have under way."),
  part("o-life-use", 10, "A new kind that is of use to people does {n} days of it instead."),
  // The young peoples (runtime/space/age/young.js, peoples.js).
  part("o-young-first", 2, "You meet the first of the thirty young peoples once you have {n} regions of the galaxy, wherever they are. Any other you meet when your people come to its region, or a ship of yours or you yourself to its star.", never),
  part("o-young-many", 30, "{n} young peoples live in the galaxy, of the thirty there are. Deleted, there are none.", { high: 30 }),
  part("o-young-year", 2016, "They stand where they begin, from tools to the stars, on 1 January of the year {n}, and climb from there.", { none: 2016, high: 9999 }),
  part("o-young-pace", 100, "The young peoples climb by themselves at {n} of 100 of their own pace, from tools to cities, machines, first flight and the stars.", { high: 10000 }),
  part("o-young-trade", 1.5, "One you trade with climbs {n} times as fast.", { none: 1 }),
  part("o-young-help", 3, "One you help climbs {n} times as fast.", { none: 1 }),
  part("o-young-bad", 120, "One year in {n}, a young people has bad years and loses some of what it has learned. Never a whole step.", { ...never, high: 99999999 }),
  part("o-young-earn1", 10, "Trade with a young people that has cities brings you £{n} million a month.", { high: 99999999 }),
  part("o-young-earn2", 40, "Trade with one that has machines brings £{n} million a month.", { high: 99999999 }),
  part("o-young-earn3", 150, "Trade with one that has flown off its world brings £{n} million a month.", { high: 99999999 }),
  part("o-young-earn4", 600, "Trade with one that has reached the stars brings £{n} million a month.", { high: 99999999 }),
  part("o-young-watch", 5, "Watching a young people costs £{n} million a month.", { high: 99999999 }),
  part("o-young-learn", 1, "Each month of watching does {n} days of research, in everything you have under way."),
  part("o-young-cost", 50, "Helping a young people costs £{n} million a month.", { high: 99999999 }),
  part("o-young-unrest", 4, "Each year of your help adds {n} to its unrest."),
  part("o-young-calms", 2, "Each year without your help takes {n} off its unrest."),
  part("o-young-war", 100, "Once its unrest is {n}, a young people goes to war with itself over what you brought. What you do with it ends.", { ...never, high: 9999 }),
  part("o-young-lost", 33, "Such a war costs it {n}% of the way to its next step. Never a whole step."),
  part("o-young-shut", 5, "After such a war it lets nobody trade with it or help it for {n} years."),
  part("o-young-guards", 4, "A young people is guarded while {n} warships of yours are in port at its star.", never),
  part("o-young-likes-trade", 15, "A young people thinks {n} of 100 better of you while you trade with it."),
  part("o-young-likes-help", 25, "It thinks {n} of 100 better of you while you help it."),
  part("o-young-likes-guard", 10, "It thinks {n} of 100 better of you while your warships guard it."),
  part("o-young-likes-visit", 5, "It thinks {n} of 100 better of you once you have been there yourself."),
  part("o-young-likes-quiet", 5, "One that prizes being left alone, or being asked about, thinks {n} of 100 better of you while you leave it alone, or watch it."),
  part("o-young-prized", 2, "What a young people prizes most counts {n} times.", { none: 1 }),
  part("o-young-hates-war", 30, "It thinks {n} of 100 worse of you for a war over what you brought."),
  part("o-young-forgets", 10, "It remembers such a war for {n} years."),
]);
// Space stations (runtime/space/age/stations.js).
export const STATION_NUMBERS = Object.freeze([
  { id: "s-needs", usual: 1, only: true, text: "A Wheel needs Orbital Dock, and a Twin wheel needs Turning Cities. Deleted, neither needs any research." },
  part("s-wheel-price", 2, "A Wheel, the station with one street, costs £{n} billion.", { high: 99999999 }),
  part("s-wheel-months", 12, "A Wheel takes {n} months to build.", { high: 1000 }),
  part("s-wheel-month", 35, "A Wheel that is full brings its owner £{n} million a month.", { high: 99999999 }),
  part("s-twin-price", 15, "A Twin wheel, the largest station, costs £{n} billion.", { high: 99999999 }),
  part("s-twin-months", 24, "A Twin wheel takes {n} months to build.", { high: 1000 }),
  part("s-twin-month", 260, "A Twin wheel that is full brings its owner £{n} million a month.", { high: 99999999 }),
  part("s-fill", 24, "A new station is full after {n} months. Until then it brings less. Deleted, it is full at once.", { high: 1000 }),
  part("s-refuse", 25, "Whoever owns a station lets you in as long as they think {n} of 100 of you. Free ones take anybody. Deleted, they all do."),
  part("s-load", 1, "In a market a load of anything costs £{n} million. Better goods, from later research, cost half as much again each time.", { high: 99999999 }),
  part("s-cheap", 60, "Round a world that is rich in it, a load costs {n}% of that.", { none: 100, high: 99999999 }),
  part("s-dear", 160, "Round a world that is poor in it, a load costs {n}% of that.", { none: 100, high: 99999999 }),
]);
// Jobs and bounties in space (runtime/space/age/jobs.js), and the hold of the ship he flies (hold.js). A deleted kind of job is never offered.
export const SPACE_JOBS = Object.freeze([
  part("j-hunt", 15, "Bringing down a ship somebody wants gone pays {n}% of what a ship to fly costs.", { high: 99999999 }),
  part("j-rescue", 6, "Reaching a ship without power pays {n}% of what a ship to fly costs.", { high: 99999999 }),
  part("j-deliver", 4, "Taking loads where they are needed pays {n}% of what a ship to fly costs.", { high: 99999999 }),
  part("j-smuggle", 12, "Smuggling pays {n}% of what a ship to fly costs.", { high: 99999999 }),
  part("j-way", 25, "Every job pays {n}% more for each 30 days of flying it takes.", { high: 99999999 }),
  part("j-loads", 10, "A delivery or a smuggling job is for {n} loads."),
  part("j-days", 60, "You have twice as long for a job as the flight takes, and {n} days more.", { high: 9999 }),
  part("j-days-rescue", 30, "For a rescue you have twice as long as the flight takes, and {n} days more.", { high: 9999 }),
  part("j-adrift", 6, "Near each place where people live, a ship breaks down in 1 month out of {n}.", { ...never, high: 9999 }),
  part("j-banned", 3, "Where a law bans something, somebody wants it smuggled in, in 1 month out of {n}.", { ...never, high: 9999 }),
  part("j-likes", 2, "Whoever you do a job for thinks {n} of 100 better of you."),
  part("j-keeps", 10, "If you don't bring loads by the day, they stay in your ship, and whoever they belonged to thinks {n} of 100 worse of you."),
  part("j-time", 80, "In flight a delivery has {n} seconds.", { none: Infinity, high: 9999 }),
  part("j-knock", 1, "On a delivery each hard knock costs {n} of the loads.", { high: 9999 }),
  part("j-caught", 2, "A patrol catches you after {n} seconds beside you: you lose the loads and the pay.", { none: Infinity, high: 9999 }),
  part("j-air", 170, "In flight a ship without power has air for {n} seconds.", { none: Infinity, high: 9999 }),
  part("j-rock", 20, "Each rock that hits a ship without power takes {n}% of its air."),
  part("j-across", 7, "It takes {n} seconds beside a ship without power till everybody is across.", { high: 9999 }),
  part("j-search", 3, "Police look through 1 ship in {n} that docks where something is banned. They take what is banned there and what you stole from its owner.", { ...never, high: 9999 }),
  part("j-price-caught", 5, "Caught with loads like that, you have a price on your head: {n}% of what a ship to fly costs.", { high: 99999999 }),
  part("j-price-raid", 15, "Whoever loses a ship to you on a job against their law puts a price on your head: {n}% of what a ship to fly costs.", { high: 99999999 }),
  part("j-price-years", 5, "Whoever put a price on your head keeps you out of their stations till you pay it, or for {n} years. Free stations let you in.", { none: Infinity, high: 9999 }),
  { id: "n-hold", usual: 20, none: Infinity, high: 99999999, text: "The ship you fly has room for {n} loads." },
]);
// Flying between the planets by himself (Game/Space/fly/system/). A deleted one is that nothing holds it back, or that it takes no time.
export const SPACE_WAY = Object.freeze([
  part("w-rate", 110, "Your hyperdrive takes you {n}% of the way to the nearest world in a second, so it is slow near a world and fast far from any.", { none: 1000, high: 1000 }),
  part("w-away", 2.6, "Straight away from a world it goes {n} times as fast as that.", { none: 1, high: 10 }),
  part("w-most", 450, "It never goes faster than {n} million km a second.", { ...never, high: 99999 }),
  part("w-stop", 85, "It turns itself off when you come to a world, as high above it as {n}% of that world's radius.", { high: 1000 }),
  part("w-least", 1300, "It never turns itself off lower than {n} km above a world.", { high: 99999 }),
  part("w-point", 0.7, "Point your ship at another world for {n} seconds on the way, and you are bound for it.", { high: 60 }),
  part("w-rocket", 259, "When you fly there yourself, a rocket takes {n} days for 225 million km, about as far as Mars is.", { high: 9999 }),
  part("w-nuclear", 166, "When you fly there yourself, a nuclear engine takes {n} days for 225 million km.", { high: 9999 }),
]);
// Those who come after him (runtime/family/livingOn.js). A deleted one is that nothing of it happens, or that nothing stops it.
export const FAMILY = Object.freeze([
  { id: "f-on", usual: 1, only: true, text: "Your grown children, and those who come after them, live on by themselves as time passes, as the rules below say. What you or the story say of somebody always comes first." },
  part("f-from", 20, "Once they are grown up and {n} or older they may find a partner. Deleted, nobody does.", never),
  part("f-partner", 12, "Each year {n} of 100 of those who are alone find one: a daughter a man, a son a woman, unless you or the story say otherwise."),
  part("f-child", 14, "Each year {n} of 100 couples have a child, ten months or more after the last one."),
  part("f-until", 42, "They have children till one of the two is older than {n}. Deleted, there is no such age.", never),
  part("f-most", 4, "By itself a couple has at most {n} children.", never),
  part("f-work", 21, "They take a job when they are {n}. Deleted, nobody does.", never),
  part("f-old", 85, "They and their partners die of old age at about {n}, up to 15 years sooner or later. Whoever has stopped ageing doesn't. Deleted, nobody dies of old age.", { ...never, high: 100000 }),
]);
const MOST = 1000, by = new Map([...NUMBERS, ...PLOT_NUMBERS, ...RELIGION, ...FAMILY, ...PEOPLE_ALOFT, ...LEGEND_NUMBERS, ...STAND_NUMBERS, ...SHIP_CREW, ...SPACE_GOODS, ...LINKS, ...STEP_IN, ...COLONY_PEOPLE, ...SPACE_CLIMB, ...SPACE_EXOTIC, ...SPACE_OTHERS, ...SPACE_JOBS, ...SPACE_WAY, ...SPACE_BATTLES, ...STATION_NUMBERS, ...MOSTS].map((one) => [one.id, one]));
export const usualOf = (id) => by.get(id).usual;
// What it is in this scenario: his number, no limit where he deleted it, and the usual one where he said nothing.
export const ruleNumber = (world, id) => {
  const { usual, none = MOST, part: parted = false, high = MOST } = by.get(id), said = changesOf(world)[id];
  if (said === undefined) return usual;
  const number = parted ? Number(said) : Math.floor(Number(said)); return !said.trim() ? none : Number.isFinite(number) && number >= 0 ? Math.min(high, number) : usual;
};
export const ruleHolds = (world, id) => changesOf(world)[id]?.trim() !== "";

export const HIGHEST = 99999999;
// The most of a thing is asked for where only a record is at hand, so what the world at hand says is kept here (gameState.js normalizeWorldState takes it up).
const seen = new Map();
let hand = {}, lastWorld = {}, turn = 0;
// Whether he may write a part of a whole one ("0.5").
export const mayPart = (id) => by.get(id).part === true;
export const highestOf = (id) => by.get(id).high ?? (id.startsWith("m-") ? HIGHEST : MOST - 1);
export const takeLimits = (world) => {
  const his = changesOf(world); hand = {}; turn = globalTurn();
  lastWorld = { builtInRules: world?.builtInRules, lockedRules: world?.lockedRules };
  for (const { id, usual, high } of MOSTS) if (typeof his[id] === "string") {
    const said = his[id].trim(), number = Math.floor(Number(said)), most = !said ? high ?? Infinity : Number.isFinite(number) && number >= 0 ? Math.min(high ?? HIGHEST, number) : usual;
    hand[id] = most; if (most > (seen.get(id) ?? usual)) seen.set(id, most);
  }
};
// How many there can be before one more is refused; and how many a record keeps, never fewer than any world here has asked for, so that nothing of a game is lost.
// (The global rules can come in after the world at hand did.)
const fresh = () => { if (turn !== globalTurn()) takeLimits(lastWorld); };
export const mostOf = (id) => { fresh(); return hand[id] ?? usualOf(id); };
export const keptOf = (id) => { fresh(); return Math.max(usualOf(id), seen.get(id) ?? 0); };
// `after` without what is one too many. What was there `before` always stays.
export const noMore = (id, before, after) => {
  const most = mostOf(id); if (after.length <= most || after.length <= before.length) return after;
  const had = new Set(before.map((one) => one.id)); let room = most - after.filter((one) => had.has(one.id)).length;
  return after.filter((one) => had.has(one.id) || (room -= 1) >= 0);
};
export const noneTooMany = (ids, before, after) => { let out = after; for (const [key, id] of Object.entries(ids)) { const rows = noMore(id, before[key] || [], after[key] || []); if (rows !== after[key] && after[key]) out = { ...out, [key]: rows }; } return out; };
// All of them, whatever their kind: what can be locked or made global (GameUI/GlobalRules.jsx, server/gameRules.js).
export const EVERY_NUMBER = Object.freeze([...by.values()]);
