/*! Open Historia — strikes as they are played on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A strike (runtime/strikes.js) is a few words: who, with what, from where, at
// what, how many, how many shot down. This turns one into what is SEEN, moment
// by moment: each missile on its own arc from where it is launched to where it
// comes down, each aircraft in its place in a formation, the bombs it lets go;
// and where one arrives, the blast: for a nuclear weapon a flash, a fireball, a
// shock wave that spreads over the ground and a glow that lingers, for bombs a
// scatter of bursts.
//
// One a Tesla coil shoots down (a strike's `by`, "tesla coil") is let come
// close: the coil on the ground near what it was aimed at gathers its charge,
// and lightning leaps up and strikes it, flickering and forking for a moment
// before it bursts.
//
// A BEAM (an orbital beam) flies no way at all. It gathers at a point high
// over the side it was fired from, then comes down onto the place in a moment
// and holds there: a white core in a wide cold glow, a fire spreading under it
// and a wave going out over the ground, then a scorch that glows on after it
// is gone. One that is deflected stops above the place, on a shield that
// ripples where it meets it, and nothing under it burns.
//
// A PULSE (an emp burst) flies no way either. It bursts high over the place:
// a cold point gathers there and flashes, rings of charge race out over the
// ground with arcs crackling inside them, and under them the lights of the
// place flicker and go out; a shadow lies over it while its power is down, and
// lifts. One that is stopped breaks on a shield that ripples, and the lights
// stay on.
//
// A LASER STRIKE is a focused red beam fired straight from its launch site
// at its target. First it locks on: a faint aiming line flickers between them
// and a small red dot settles on the target. Then red light gathers at the
// launch site, and the beam fires: a white-hot core inside a deep red beam in
// a faint red haze. Where it strikes there is a blinding hot spot with sparks
// and vapour thrown off it, and the spot is drawn slowly across the target,
// cutting a molten line. Then it is gone, and the cut cools from bright orange
// through deep red to char. Each beam of a strike of more makes its own cut,
// one after another. One that is stopped blooms and scatters short of its
// target, and cuts nothing.
//
// A TITAN STRIKE is a colossal war robot where it stands (its unit, or its
// launch site): it looms up out of a shudder of dust, its core and eyes power
// up, and from its two eyes it fires twin red lasers, as a laser strike's, at
// its target, cutting two lines side by side; a volley for each it fires. Its
// eyes flare while they burn. Then they dim, and it fades back into the map.
//
// PARATROOPERS fly in as a bombing run does, in transport aircraft; as each
// comes over the drop zone a stick of soldiers jumps from it, their canopies
// opening one after another behind it. They sway down, drifting with the wind,
// their shadows closing in under them, and land scattered round the target,
// each with a puff of dust, the canopy collapsing beside him; for a while they
// stay there, gathered. An aircraft shot down drops nobody.
//
// A PRANK BOMB flies as a missile does, and where it lands it pops into a
// great burst of glitter and confetti: pieces of every colour flung out and
// fluttering down, twinkling as they turn, curling streamers, and a gold
// shimmer that hangs a moment over the place.
//
// A ROCKET LAUNCH is no attack: a rocket going up into space from its launch
// site. Its engines light in a white flash and a cloud of smoke billows out
// round the pad; then it climbs, slowly and then faster, a bright flame under
// it and a long white trail of exhaust behind it that thins to grey, leaning
// over to the east as it goes, as launches do. High up its first stage falls
// away in a small flash, and it climbs on, a point of light, until it is gone;
// the smoke at the pad drifts and thins. Each rocket of a launch of more goes
// up a while after the last. (On a flat map, up is drawn leaning north, as
// fireworks are.)
//
// A FIREWORK DISPLAY is a show over a place: shells streak up from it one
// after another and burst, round, in rings, or as drooping gold willows, their
// stars falling and crackling out, the ground under them lit in their colour;
// and at the last a finale, the rest of them bursting together. (On a flat
// map, which has no up, up is drawn leaning north, as if seen from the south.)
// A SHIELD DOME rises over a place, glowing: a dome of light drawn as its
// lines of latitude and longitude (standing up off the ground on a globe), a
// shimmer running round it and a bright rim. It stands while the turn's
// strikes play, then flickers and sinks away. What it stops of another side's
// strike on the place beneath it (those told as shot down) breaks on it where
// it meets it: a flash, ripples running out over the dome, and the dome flaring.
//
// A GRAVITY BOMB comes in on a missile's high arc. Where it lands the place
// caves in: the ground darkens, rings of light crush inward, the lights round
// it are torn loose and spiral in, and a black core grows inside a blazing,
// spinning rim. It holds, crushed to a point; then it snaps back: a blinding
// flash, a shock wave that tears out far past where it pulled from, debris
// flung out, ripples rolling on through space, and a black scar left with a
// crackling rim.
//
// A DRONE STRIKE is one attack drone (a delta wing with a propeller at its
// tail) droning in on its target under a small red mark and diving onto it;
// or, of more than one, a wave of them in a loose line, one hitting after
// another.
//
// A DRONE SWARM streams out in a trickle of quadcopters, weaving and braiding as it comes,
// red lights blinking. At its target it splits into two rings that circle
// against each other under a turning red target mark, then the drones peel off
// one by one and dive on it, each hit a small blast: a ripple of them. Those
// shot down are met by tracer from the ground and pop in the air.
//
// A CLOUD MISSILE (chemical, smoke, incendiary or white phosphorus) flies as a missile does, but
// where it lands it only pops, and a cloud of its own colour billows out of it
// and drifts with the wind: green gas, grey smoke, or a red haze with embers
// flickering under it. White phosphorus bursts in the air above instead, and
// burning streamers rain down from it trailing white smoke, then its white
// cloud hangs with white-hot sparks under it. It hangs there a while and thins away.
//
// A REALITY TEAR flies no way at all: the map itself breaks where it strikes.
// First it glitches: a hairline crack flickers across the place, doubled in
// red and cyan, with static crawling round it. Then it rips: the crack gapes
// into a jagged rift, white-hot at its lips, and through it is a void behind
// the map, black and full of drifting stars. Pieces of the map round it are
// torn off and dragged into it, arcs leap across it, and space ripples round
// it. At the moment it rips, it breaks out of the map: the screen itself
// cracks from where it is, shakes and glitches, and the tear runs on across
// the whole screen (StrikeLayers.jsx draws that part, from the `screen` this
// gives). Then the rift snaps shut in a flash, the screen's cracks heal, and a
// thin violet scar is left flickering where it was. One that is stopped only
// gapes a little and is stitched shut again, and the screen is left alone.
//
// ONE THAT IS INTERCEPTED NEVER ARRIVES. What brings it down is seen leaving
// the ground on the defenders' side and climbing to meet it; where they meet
// the missile or the aircraft blows up in the air, and what is left of it
// falls, trailing smoke. A strike of which all were shot down hits nothing.
//
// planStrike() lays a strike out once (its units, their timings, where each
// comes down). strikeItemsAt() says what is drawn of a plan at a time: ribbons
// (trails, shock rings), points (heads, aircraft, flashes) and discs, each
// with a height above the ground.
//
// On a GLOBE that height is drawn (strikeCustomLayer.js): a missile's arc is
// an arc in space, with its shadow on the ground under it, and an aircraft
// flies above the land. A FLAT map has no up, so there a missile's way is
// bowed to one side instead, as such arcs are drawn on any map; and on both an
// aircraft casts its shadow a little way off, which is how one is seen to be
// off the ground from straight above.
//
// Pure, and nothing here is left to chance twice: the same strike is the same
// spectacle every time it is played.

import { cloudOf, fliesAsAircraft, isAntiSatellite, isBeam, isFireworks, isGravity, isLaser, isLaunch, isNuclear, isParatroopers, isPrank, isPulse, isShield, isSwarm, isTear, isTitan } from "../../runtime/strikes.js";
import { mapKm, mapOffset } from "../../../server/mapDistance.js";
import { currentMapMeasure } from "../../runtime/mapMeasure.js";

const RAD = Math.PI / 180;
const EARTH_KM = 6371;
// The most of a strike that is drawn: a salvo of hundreds is a dozen arcs.
export const MISSILES_SHOWN_MOST = 14;
export const AIRCRAFT_SHOWN_MOST = 20;
// How high things fly, in kilometres. A ballistic missile's arc is as high as
// it is: about a quarter of its range, up to some 1,300 km. Aircraft are drawn
// far higher than they fly, or on a globe they would not be seen to leave the ground.
export const APOGEE_SHARE = Object.freeze({ "silo missile": 0.24, "submarine missile": 0.22, "missile strike": 0.09 });
const APOGEE_KM = { "silo missile": [140, 1300], "submarine missile": [120, 1200], "missile strike": [22, 240] };
export const AIRCRAFT_HEIGHT_KM = 90;
// On a flat map a missile's way bows aside by this much of its arc's height.
const BOW_OF_HEIGHT = 0.55;
// (and never so far that it would be carried over a pole, where a flat map ends)
const BOW_LAT_MOST = 74;
// How long the flight is on screen, in seconds, for the shortest and the longest ways.
const MISSILE_SECONDS = [3.0, 6.6];
const AIRCRAFT_SECONDS = [5.0, 10.0];
const SALVO_GAP = 0.16;
const TRAIL_SHARE = 0.24;
// An aircraft goes on past what it bombed, this far again, and is lost to sight.
const FLIES_ON = 1.18;
// Aircraft keep this far apart: 16 km where the map is close in, and where it
// is far out as many kilometres as this many pixels are, so that each can be
// told from the next. Never so far that a formation is wider than half its own
// flight: on a short raid seen from far out they are drawn smaller instead.
const FORMATION_KM = 16;
const FORMATION_PX = 21;
const AIRCRAFT_PX = [8, 17];
// Bombs: where along its way an aircraft lets each go, and how long one falls (s).
const BOMBS = 3;
const BOMB_FROM = 0.925;
const BOMB_GAP = 0.025;
const BOMB_FALLS = 0.5;
const NUCLEAR_BOMB_FROM = 0.9;
const NUCLEAR_BOMB_FALLS = 0.9;
// The blast: how far its fireball, its shock wave and its second wave go (km),
// the least each is drawn on the screen (px), and for how long each is seen (s).
const NUCLEAR = { fire: 62, wave: 190, second: 270, glow: 30, fireFor: 3.4, waveFor: 3.0, secondFor: 3.9, glowFor: 7.5, firePx: 9, wavePx: 30, secondPx: 44, glowPx: 6 };
const BURST = { fire: 9, wave: 26, fireFor: 0.95, waveFor: 1.1, firePx: 3, wavePx: 8 };
// One that is intercepted. What brings it down rises from the ground on the
// defenders' side of it (from where its own way would have ended, or no farther
// off than INTERCEPTOR_KM_MOST along it) and takes this long to meet it, for
// the nearest and the farthest (s). Then the blast in the air, the smoke it
// leaves, and what is left of it falling, still going the way it went: each is
// seen this long (s), and the pieces fall at least this far over the ground
// (km, and px of the screen).
const INTERCEPTOR_SECONDS = [0.8, 1.5];
const INTERCEPTOR_KM_MOST = 1400;
const AIR_BURST_FOR = 1.3;
const AIR_FLASH_FOR = 0.8;
// (How large the head of what is sent up is drawn, px.)
export const INTERCEPTOR_HEAD_PX = 8;
const AIR_SMOKE_FOR = 2.4;
const DEBRIS = 5;
const DEBRIS_FALLS = 1.9;
const DEBRIS_KM = { missile: 40, aircraft: 14 };
const DEBRIS_PX = 46;
// How long a strike is played after its last unit is done, when any was shot down.
const AFTER_INTERCEPTION = 2.6;
// A beam: the most drawn of a strike of many, how high it comes from on a
// globe (km), how far to the side of the place it comes from (km, and at least
// this many px of the screen, so it is seen as a beam and not a dot), and how
// far apart the beams of one strike come down (km). Its times (s): gathering,
// coming down, held, fading out, and between one beam of a strike and the next.
// Then what it does where it comes down: the fire under it, the wave over the
// ground and the scorch it leaves (km, the least px, how long each is seen, s),
// and how wide the beam is drawn (px).
export const BEAMS_SHOWN_MOST = 6;
export const BEAM = Object.freeze({
  orbitKm: 900,
  slantKm: 240,
  slantPx: 90,
  spreadKm: 7,
  gathers: 0.8,
  drops: 0.18,
  holds: 1.6,
  fades: 0.55,
  gap: 0.42,
  fire: 16,
  firePx: 7,
  wave: 85,
  wavePx: 26,
  waveFor: 1.9,
  scorch: 11,
  scorchPx: 5,
  scorchFor: 6.5,
  corePx: 3.4,
  glowPx: 15,
});
// A Tesla coil: how near the place it was aimed at it lets one come (km), how far
// from that place its coil stands (km, least and most), how long it gathers its
// charge before the lightning, how long the lightning lasts after it strikes,
// how often the bolt changes its shape (times a second), how many bends it has,
// how far a bend strays (a share of its length), and how wide it is drawn (px).
export const TESLA = Object.freeze({
  reachKm: 45,
  coilKm: [3, 12],
  charges: 0.55,
  lingers: 0.4,
  flickers: 18,
  bends: 11,
  strays: 0.09,
  corePx: 2.2,
  glowPx: 10,
});
// Where along its way a deflected beam is stopped: above the place, on the shield over it.
const BEAM_STOPPED_AT = 0.84;
// A pulse: the most drawn of a strike of many, how high it bursts on a globe
// (km), how far apart the bursts of one strike are (km), and its times (s):
// gathering, the flash, between one ring of charge and the next, how long a
// ring takes to reach its edge, how long arcs crackle, how long the place stays
// dark, how long its lights take to come back and how long it is seen lit
// again after, and between one burst and the next. Then how far its rings reach (km, and at least this many px), how many
// rings, arcs and lights there are, how far a stopped one's rings get (a share
// of its reach) and how dark the shadow it leaves is.
// A cloud missile's cloud: how wide it billows (km, and at least this many px),
// how many puffs it is made of, how far the wind carries it while it is seen
// (km, and px), and its times (s): growing, hanging, thinning away. Then how
// thick it is at most, for each kind (smoke hides what is under it; gas and
// haze are seen through), and how many embers flicker under a red one.
export const CLOUD = Object.freeze({
  km: 46,
  px: 38,
  puffs: 12,
  driftKm: 22,
  driftPx: 16,
  grows: 2.0,
  hangs: 3.0,
  thins: 3.2,
  thickest: Object.freeze({ chemical: 0.62, smoke: 0.8, incendiary: 0.62, phosphorus: 0.78 }),
  embers: 10,
  // White phosphorus: how high it bursts (km), how many streamers fall, how far out they land (share of the cloud), and how long they fall (s).
  burstKm: 2.5,
  streamers: 11,
  streamerReach: 0.95,
  // (Its cloud comes out of where they fall, this long after the burst, s.)
  smokeAfter: 0.9,
  falls: 1.4,
});
export const CLOUD_LASTS = CLOUD.grows + CLOUD.hangs + CLOUD.thins;
export const PULSES_SHOWN_MOST = 4;
// A titan strike: how tall the robot is drawn (px), how long it looms up and
// powers up (s), how many volleys at most and how long between them, how long
// it stands after its last and fades; its shape (see strikeCustomLayer.js).
export const TITAN = Object.freeze({ px: 72, looms: 1.4, powers: 0.9, most: 3, volleyGap: 1.6, stands: 1.4, fades: 1.1, shape: 12 });
// A laser strike: how many beams are drawn at most, how long it locks on,
// charges, burns and how long its cut is seen cooling (s), how long after one
// beam the next fires, how long a cut it makes (km, and at least px), and where
// along its way one that is stopped scatters.
export const LASER = Object.freeze({ most: 4, locks: 0.9, charges: 0.6, burns: 2.6, cools: 4.5, gap: 0.8, cutKm: 18, cutPx: 50, stoppedAt: 0.86 });
// Paratroopers: how many jump from each aircraft, over how long a stretch
// before and past the target they jump (km, and at least px), how long a canopy takes to open and to come down (s), how high
// they jump from on a flat map (px, drawn leaning north as fireworks are), how
// far the wind carries them (km, and at least px), how large a canopy is drawn
// (px), and how long they are seen on the ground after landing (s).
export const CHUTES = Object.freeze({ each: 7, zoneKm: 22, zonePx: 60, past: 0.1, opens: 0.35, falls: 3.4, highPx: 34, lean: 0.75, driftKm: 4, driftPx: 12, px: 17, man: 9, stay: 2.6 });
// A prank bomb's burst: how far it flings its confetti (km, and at least px),
// how many pieces and streamers, and how long it is seen (s).
export const PRANK = Object.freeze({ km: 26, px: 64, pieces: 90, streamers: 10, lasts: 6.5 });
// A firework display: how many shells for one told as one show, the most, how
// long between them and how long its finale holds back; how high they burst and
// how wide (km, and at least px); how long a shell rises and its stars burn (s);
// how many stars a shell has.
export const FIREWORKS = Object.freeze({
  one: 14,
  most: 30,
  gap: 0.55,
  finale: 5,
  highKm: 12,
  highPx: 64,
  wideKm: 10,
  widePx: 40,
  rises: 0.9,
  burns: 2.2,
  stars: 30,
  lean: 0.75,
});
// A rocket launch: how many rockets are drawn at most and how long after one
// the next goes up; how long its engines light, how long it climbs and how
// long its smoke hangs (s); how high it climbs (km, and px, within bounds), how
// far east it leans over meanwhile (a share of its height), when its first
// stage falls away (a share of its climb); how wide the smoke at the pad
// spreads (km, and at least px).
// topLasts: how long (s) the flash at the top of the climb lasts, where a rocket reaches orbit or a
// shot at a satellite bursts; debris: how many pieces that burst throws out.
// The browser event a rocket reaching orbit raises (StrikeLayers.jsx), for the space layer (SpaceLayer.jsx): { from: [lng, lat] }.
export const LAUNCH_REACHED_ORBIT_EVENT = "oh:launch-reached-orbit";
export const LAUNCH = Object.freeze({ most: 3, gap: 2.6, lights: 0.9, climbs: 6.5, smokes: 9, highKm: 160, highPx: 230, highMost: 1600, east: 0.35, staging: 0.55, smokeKm: 6, smokePx: 26, topLasts: 1.4, debris: 14 });
// The colours confetti and fireworks come in.
const FESTIVE = Object.freeze([[1, 0.8, 0.28], [1, 0.26, 0.2], [1, 0.56, 0.16], [0.2, 0.92, 0.84], [0.42, 1, 0.36], [0.36, 0.62, 1], [1, 1, 0.94]]);
// A shield dome: how wide (km, and at least px), how high it stands as a share
// of how wide, how long it rises, stands at least, and sinks (s); how many
// rings and ribs it is drawn with; how long a hit on it is seen, and its ripples.
export const DOME = Object.freeze({
  km: 26,
  px: 44,
  tall: 0.7,
  rises: 1.3,
  stands: 6,
  sinks: 1.4,
  rings: 4,
  ribs: 12,
  hitFor: 1.3,
  ripples: 3,
  // (How far north its height leans on a flat map, as a share of it.)
  lean: 0.6,
});
// How wide a dome is drawn on a map looked at from this far out.
export const domeKm = (kmPerPixel = 0) => Math.max(DOME.km, DOME.px * (Number(kmPerPixel) > 0 ? Number(kmPerPixel) : 0));
// A gravity bomb: how far it pulls in from and how large its core and its scar
// are (km, and at least px); how far its shock wave goes (km, px); how long it
// collapses, holds, and how long its wave, its ripples and its scar are seen
// (s); how many rings crush in, how many lights are torn in, and how many
// ripples roll out after.
export const GRAVITY = Object.freeze({
  pullKm: 60,
  pullPx: 70,
  coreKm: 8,
  corePx: 10,
  scarKm: 28,
  scarPx: 30,
  waveKm: 230,
  wavePx: 210,
  collapse: 1.8,
  hold: 0.35,
  waveFor: 2.8,
  rippleGap: 0.6,
  rippleFor: 2.6,
  scarFor: 6.5,
  rings: 5,
  debris: 34,
  ripples: 4,
});
export const GRAVITY_SNAP = GRAVITY.collapse + GRAVITY.hold;
export const GRAVITY_LASTS = GRAVITY_SNAP + Math.max(GRAVITY.scarFor, GRAVITY.rippleGap * GRAVITY.ripples + GRAVITY.rippleFor);
// A drone swarm: how many drones are drawn (the fewest, as many as there are
// up to the most, and how many for a swarm told as one); how high they fly
// (km); how long they take to arrive (s: the least, plus one for each so many
// km, and the most); how long they take to set off, all of them; how far they
// weave and bow aside (km, share of the way); the rings they circle in (km,
// and at least px), how fast (degrees a second), how long each circles (s,
// least and most), how long its dive takes and its blast is seen (s).
// The shapes a drone is drawn with (see strikeCustomLayer.js), and how large
// (px): one alone, one of a wave, one of a swarm.
// (A drone's shadow is drawn as its shape and two, and lies this many px off it.)
export const DRONE_SHAPE = Object.freeze({ delta: 4, quad: 5, shadowOf: 2 });
// A transport aircraft's shape, and its shadow's (see strikeCustomLayer.js); and how much larger it is drawn than a bomber.
export const TRANSPORT_SHAPE = Object.freeze({ plane: 8, shadow: 9, larger: 1.3 });
// A parachute's canopy and the soldier under it (see strikeCustomLayer.js).
export const CHUTE_SHAPE = Object.freeze({ canopy: 10, soldier: 11 });
export const DRONE_PX = Object.freeze({ single: 28, wave: 21, swarm: 17 });
const DRONE_SHADOW_PX = 6;
// A drone strike of more than one: the most drawn, how long after each other
// they set off (s), and how far apart their lanes are (km, and at least px).
export const DRONE_WAVE = Object.freeze({ most: 12, gap: 0.42, laneKm: 3, lanePx: 9, dive: 0.16 });
export const SWARM = Object.freeze({
  least: 12,
  most: 40,
  one: 26,
  highKm: 0.6,
  seconds: Object.freeze([3.6, 700, 8]),
  launch: 1.1,
  weaveKm: 5,
  // (How wide it spreads on its way, km, and at least px.)
  spreadKm: 12,
  spreadPx: 26,
  bend: 0.07,
  ringKm: 13,
  ringPx: 30,
  turns: 150,
  circles: Object.freeze([0.5, 2.6]),
  dives: 0.42,
  blast: 1.1,
  tracer: 0.35,
});
export const PULSE = Object.freeze({
  burstKm: 40,
  spreadKm: 30,
  gathers: 0.7,
  flash: 0.45,
  ringGap: 0.32,
  ringFor: 1.7,
  arcsFor: 1.4,
  darkFor: 5.5,
  wakes: 1.8,
  lit: 0.8,
  gap: 0.9,
  reach: 110,
  reachPx: 46,
  rings: 3,
  arcs: 9,
  lights: 14,
  stoppedAt: 0.32,
  dark: 0.42,
});
// A reality tear: the most drawn of a strike of many and how long between
// them (s), how far apart they open (km); how long the rift is and how wide it
// gapes at most (km, and at least px); its times (s): glitching, ripping open,
// held open, snapping shut, the scar seen after and how long the screen's
// cracks take to heal; how many jags its crack has, how many pieces of the map
// it tears in, how many stars are seen through it and how many arcs leap
// across it; and how far one that is stopped gapes (a share of the most).
export const TEAR = Object.freeze({
  most: 3,
  gap: 1.3,
  spreadKm: 30,
  lengthKm: 90,
  lengthPx: 150,
  wideKm: 12,
  widePx: 18,
  flickers: 1.0,
  rips: 0.4,
  holds: 3.0,
  seals: 0.3,
  scarFor: 5.0,
  heals: 0.9,
  jags: 16,
  shards: 28,
  stars: 36,
  arcs: 3,
  stoppedAt: 0.3,
});
export const TEAR_OPENS = TEAR.flickers + TEAR.rips;
export const TEAR_SEALS = TEAR_OPENS + TEAR.holds;
export const TEAR_LASTS = TEAR_SEALS + TEAR.seals + TEAR.scarFor;
// (One that is stopped: its glitch, its little gape, and the shield's ripple dying away.)
export const TEAR_STOPPED_LASTS = TEAR_OPENS + 1.4;
// An aircraft's shadow lies this much of its height away, and no farther than this on the screen (px).
const SHADOW_OF_HEIGHT = 0.6;
const SHADOW_PX_MOST = 14;
const SHADOW_BEARING = 135;

const COLOURS = {
  head: [1, 0.97, 0.86],
  trail: [1, 0.62, 0.24],
  smoke: [0.72, 0.72, 0.76],
  aircraft: [0.9, 0.92, 0.95],
  contrail: [0.95, 0.96, 1],
  flash: [1, 0.96, 0.8],
  fire: [1, 0.7, 0.26],
  glow: [0.86, 0.3, 0.1],
  wave: [1, 0.93, 0.8],
  bomb: [1, 0.86, 0.5],
  splash: [0.78, 0.9, 1],
  shadow: [0.02, 0.03, 0.05],
  // What is sent up to bring a missile or an aircraft down: cold, where the attack is fire-coloured.
  interceptor: [0.86, 0.98, 1],
  interceptorGlow: [0.08, 0.5, 0.98],
  // Lightning: a white bolt in an electric glow.
  bolt: [0.95, 0.98, 1],
  boltGlow: [0.4, 0.72, 1],
  // A beam: a white core in a cold glow, and the scorch it leaves.
  beam: [0.97, 1, 1],
  beamGlow: [0.32, 0.88, 1],
  scorch: [1, 0.46, 0.14],
  // A pulse: a cold white burst, electric blue charge, warm lights going out and the dark they leave.
  pulse: [0.92, 0.98, 1],
  pulseGlow: [0.2, 0.78, 1],
  lights: [1, 0.84, 0.52],
  lightCore: [1, 0.97, 0.86],
  blackout: [0.01, 0.02, 0.05],
  // The clouds, each with a paler body and a deeper heart: green gas, grey smoke, a red haze and its embers.
  chemical: [0.55, 0.86, 0.22],
  chemicalHeart: [0.32, 0.62, 0.1],
  smoke: [0.6, 0.61, 0.63],
  smokeHeart: [0.36, 0.37, 0.39],
  incendiary: [0.92, 0.3, 0.12],
  incendiaryHeart: [0.7, 0.1, 0.05],
  ember: [1, 0.62, 0.18],
  void: [0.01, 0.01, 0.025],
  titan: [0.56, 0.08, 0.07],
  laser: [1, 0.1, 0.06],
  laserHaze: [0.85, 0.04, 0.03],
  laserCore: [1, 0.9, 0.86],
  molten: [1, 0.58, 0.16],
  char: [0.12, 0.08, 0.06],
  transport: [0.5, 0.54, 0.5],
  canopy: [0.56, 0.6, 0.4],
  rigging: [0.22, 0.24, 0.18],
  soldier: [0.26, 0.29, 0.2],
  dust: [0.78, 0.7, 0.55],
  shield: [0.42, 0.86, 1],
  shieldRim: [0.82, 0.97, 1],
  voidRim: [0.86, 0.95, 1],
  voidGlow: [0.28, 0.62, 1],
  drone: [0.24, 0.25, 0.27],
  droneLight: [1, 0.16, 0.08],
  droneTrail: [1, 0.86, 0.62],
  lockOn: [1, 0.22, 0.12],
  tracer: [1, 0.92, 0.45],
  phosphorus: [0.95, 0.96, 0.94],
  phosphorusHeart: [0.8, 0.82, 0.82],
  phosphorusSpark: [1, 1, 0.9],
  // A reality tear: white-hot lips in a violet glow, red and cyan where it glitches, the stars and haze
  // of the void behind the map, pale torn pieces of the map, and the violet scar it leaves.
  tearRim: [1, 0.95, 1],
  tearGlow: [0.7, 0.22, 1],
  tearMagenta: [1, 0.16, 0.72],
  tearRed: [1, 0.12, 0.28],
  tearCyan: [0.12, 0.95, 1],
  star: [0.9, 0.93, 1],
  nebula: [0.45, 0.12, 0.8],
  paper: [0.88, 0.85, 0.76],
  scar: [0.8, 0.45, 1],
};

const clamp = (value, least, most) => Math.min(most, Math.max(least, value));
const easeOut = (value) => 1 - (1 - clamp(value, 0, 1)) * (1 - clamp(value, 0, 1));

// A number from 0 up to 1 that belongs to one unit of one strike.
const chance = (id, unit, what) => {
  const text = `${id}|${unit}|${what}`;
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 100000) / 100000;
};

// ---- the globe ---------------------------------------------------------------------------
const toVector = (lng, lat) => [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD)];
const toLngLat = (vector) => [Math.atan2(vector[1], vector[0]) / RAD, Math.atan2(vector[2], Math.hypot(vector[0], vector[1])) / RAD];
const unit = (vector) => {
  const length = Math.hypot(vector[0], vector[1], vector[2]) || 1;
  return [vector[0] / length, vector[1] / length, vector[2] / length];
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// A longitude as the nearest of its turns to another.
const unwrap = (lng, near) => lng + 360 * Math.round((near - lng) / 360);
// (On a map that is not plain Mercator both go by its own measure: server/mapDistance.js.)
export const rangeKm = (from, to) => {
  const measure = currentMapMeasure();
  if (!measure.plain) return mapKm(measure, from[0], from[1], to[0], to[1]);
  const a = toVector(from[0], from[1]);
  const b = toVector(to[0], to[1]);
  return EARTH_KM * Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
};
// The place a distance from another, the way a bearing points (degrees clockwise from north).
export const placeFrom = ([lng, lat], bearing, km) => {
  const measure = currentMapMeasure();
  if (!measure.plain) {
    const [x, y] = mapOffset(measure, lng, lat, bearing, km);
    return [measure.flat ? x : unwrap(x, lng), y];
  }
  const angle = km / EARTH_KM;
  const phi = lat * RAD;
  const there = Math.asin(clamp(Math.sin(phi) * Math.cos(angle) + Math.cos(phi) * Math.sin(angle) * Math.cos(bearing * RAD), -1, 1));
  const across = Math.atan2(Math.sin(bearing * RAD) * Math.sin(angle) * Math.cos(phi), Math.cos(angle) - Math.sin(phi) * Math.sin(there));
  return [lng + across / RAD, there / RAD];
};
const bearingOf = (from, to) => {
  const across = (to[0] - from[0]) * RAD;
  const y = Math.sin(across) * Math.cos(to[1] * RAD);
  const x = Math.cos(from[1] * RAD) * Math.sin(to[1] * RAD) - Math.sin(from[1] * RAD) * Math.cos(to[1] * RAD) * Math.cos(across);
  return (Math.atan2(y, x) / RAD + 360) % 360;
};

// A way between two places that bows to one side: (share) => [lng, lat], for
// any share of the way along (and past its end, for what flies on). `bend` is
// how far it bows, as a share of its length: to the left of its going for a
// bend above nothing. Its longitudes are followed from its start, so a way
// that crosses the date line is one way and not two halves a world apart.
const WAY_STEPS = 96;
const bentWay = (from, to, bend) => {
  const a = toVector(from[0], from[1]);
  const b = toVector(to[0], to[1]);
  const middle = unit([a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
  const side = unit(cross(a, b));
  const reach = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
  // (The corner of the bow: pulled out to twice the bend, as a curve of this kind comes half way to its corner.)
  const corner = unit([middle[0] + side[0] * bend * reach * 2, middle[1] + side[1] * bend * reach * 2, middle[2] + side[2] * bend * reach * 2]);
  const exact = (share) => {
    const one = 1 - share;
    return toLngLat(unit([
      one * one * a[0] + 2 * one * share * corner[0] + share * share * b[0],
      one * one * a[1] + 2 * one * share * corner[1] + share * share * b[1],
      one * one * a[2] + 2 * one * share * corner[2] + share * share * b[2],
    ]));
  };
  const last = Math.round(WAY_STEPS * FLIES_ON) + 2;
  const followed = new Float64Array(last + 1);
  let before = from[0];
  for (let step = 0; step <= last; step += 1) {
    before = unwrap(exact(step / WAY_STEPS)[0], before);
    followed[step] = before;
  }
  return (share) => {
    const [lng, lat] = exact(share);
    return [unwrap(lng, followed[clamp(Math.round(share * WAY_STEPS), 0, last)]), lat];
  };
};

// Which way a missile's arc bows on a flat map, as the sign of its bend: to
// the north side, as an arc is drawn; to the other where that would carry it
// over a pole.
const bowSide = (from, to, bend) => {
  const north = unit(cross(toVector(from[0], from[1]), toVector(to[0], to[1])))[2] >= 0 ? 1 : -1;
  const highest = (sign) => {
    const way = bentWay(from, to, bend * sign);
    let most = 0;
    for (let step = 0; step <= 24; step += 1) most = Math.max(most, Math.abs(way(step / 24)[1]));
    return most;
  };
  const one = highest(north);
  if (one <= BOW_LAT_MOST) return north;
  return highest(-north) < one ? -north : north;
};

// ---- a strike laid out -------------------------------------------------------------------

// Which of `shown` units are the ones shot down: spread through the salvo.
const fallen = (shown, down) => {
  const set = new Set();
  for (let index = 0; index < down; index += 1) set.add(Math.min(shown - 1, Math.floor(((index + 0.5) * shown) / down)));
  return set;
};

// Lays a strike out. `from` and `to` are [lng, lat]; a strike without both is
// not played. `flat` says the map it is played on has no up (see above), and
// `kmPerPixel` how far out it is being looked from as it sets off.
// Returns { id, weapon, nuclear, aircraft, flat, from, to, km, count, shown,
// down, units, bomber, hits, lasts } where each unit is
// { index, start, flight, down, way(share), height(share), lands: [lng, lat] }.
// `dome`, { centre: [lng, lat], km }, is a shield dome over the place it strikes, raised by another side: what of it
// is shot down breaks on that. For a shield dome itself, `standsFor` is how long it is to stand (s).
export const planStrike = (strike, { from, to, flat = false, kmPerPixel = 0, dome = null, standsFor = 0 } = {}) => {
  if (!strike || !Array.isArray(from) || !Array.isArray(to) || ![from[0], from[1], to[0], to[1]].every(Number.isFinite)) return null;
  const km = Math.max(1, rangeKm(from, to));
  if (isBeam(strike.weapon)) return planBeam(strike, { from, to, km, flat, kmPerPixel });
  if (isPulse(strike.weapon)) return planPulse(strike, { from, to, km, flat });
  if (isShield(strike.weapon)) return planDome(strike, { to, km, flat, kmPerPixel, standsFor });
  if (isLaser(strike.weapon)) return planLaser(strike, { from, to, km, flat });
  if (isTitan(strike.weapon)) return planTitan(strike, { from, to, km, flat });
  if (isFireworks(strike.weapon)) return planFireworks(strike, { to, km, flat, kmPerPixel });
  if (isLaunch(strike.weapon) || isAntiSatellite(strike.weapon)) return planLaunch(strike, { from, to, km, flat });
  if (isSwarm(strike.weapon)) return planSwarm(strike, { from, to, km, flat, dome });
  if (isTear(strike.weapon)) return planTear(strike, { from, to, km, flat });
  const aircraft = fliesAsAircraft(strike.weapon);
  const nuclear = isNuclear(strike.weapon);
  const most = aircraft ? AIRCRAFT_SHOWN_MOST : MISSILES_SHOWN_MOST;
  const count = Math.max(1, Math.round(Number(strike.count) || 1));
  const shown = Math.min(most, count);
  const wanted = Math.max(0, Math.min(count, Math.round(Number(strike.down) || 0)));
  // As many of those shown are lost as their share of the whole: all, when all were.
  const down = wanted >= count ? shown : wanted === 0 ? 0 : clamp(Math.round((wanted * shown) / count), 1, Math.max(1, shown - 1));
  const lost = fallen(shown, down);
  const seconds = aircraft ? AIRCRAFT_SECONDS : MISSILE_SECONDS;
  // (A cloud missile is a conventional missile with another warhead: it flies as one.)
  const flown = cloudOf(strike.weapon) || isPrank(strike.weapon) ? "missile strike" : isGravity(strike.weapon) ? "silo missile" : strike.weapon;
  const flight = clamp(seconds[0] + km / (aircraft ? 1300 : 2400), seconds[0], seconds[1]) * (flown === "missile strike" ? 0.82 : 1);
  // (A bombing run ordered with a strike radius scatters its bombs as wide as it was set: runtime/strikes.js spreadKm.)
  const spread = aircraft ? (nuclear ? 6 : Number(strike.spreadKm) > 0 ? Number(strike.spreadKm) : 24) : nuclear ? 16 : 9;
  const share = APOGEE_SHARE[flown] ?? APOGEE_SHARE["silo missile"];
  const bow = !aircraft && flat ? share * BOW_OF_HEIGHT * bowSide(from, to, share * BOW_OF_HEIGHT) : 0;
  const bearing = bearingOf(from, to);
  const looked = Number.isFinite(kmPerPixel) && kmPerPixel > 0 ? kmPerPixel : 0;
  const gap = aircraft ? Math.min(Math.max(Math.min(FORMATION_KM, km * 0.03), FORMATION_PX * looked), Math.max(1, km / 8)) : 0;
  // (How long an aircraft takes to fly as far as it keeps from the next.)
  const gapSeconds = aircraft ? Math.max(0.22, (gap * flight) / km) : 0;
  const units = [];
  for (let index = 0; index < shown; index += 1) {
    const lands = placeFrom(to, chance(strike.id, index, "bearing") * 360, spread * Math.sqrt(chance(strike.id, index, "off")) * (shown > 1 ? 1 : 0));
    let way;
    let height;
    let start;
    if (aircraft) {
      // A formation: rows of five abreast, each row behind the one before.
      const row = Math.floor(index / 5);
      const place = (index % 5) - Math.min(4, shown - row * 5 - 1) / 2;
      const aside = place * gap;
      way = bentWay(placeFrom(from, bearing + 90, aside), placeFrom(to, bearing + 90, aside), 0);
      height = (at) => AIRCRAFT_HEIGHT_KM * clamp(at / 0.08, 0, 1);
      // Each row a little more than a place behind the one before, and its outer aircraft behind its middle one.
      start = (row * 1.25 + Math.abs(place) * 0.3) * gapSeconds;
    } else {
      const [low, high] = APOGEE_KM[flown] ?? APOGEE_KM["silo missile"];
      const apogee = clamp(km * share, low, high) * (0.82 + 0.36 * chance(strike.id, index, "apogee"));
      // Each of a salvo on a way of its own: a fan of them on a flat map, a sheaf on a globe.
      const own = chance(strike.id, index, "bend");
      way = bentWay(from, lands, shown > 1 ? (flat ? bow * (0.78 + 0.44 * own) : (own - 0.5) * 0.11) : bow);
      height = (at) => apogee * 4 * clamp(at, 0, 1) * (1 - clamp(at, 0, 1));
      start = index * SALVO_GAP;
    }
    // Where along its way it is shot down, or null: under a shield dome, where it meets the dome; a Tesla coil
    // lets it come close first.
    const shielded = lost.has(index) && domeOver(dome, to);
    const tesla = !shielded && strike.by === "tesla coil";
    const near = 1 - Math.min(0.5, TESLA.reachKm / km) * (0.45 + 0.55 * chance(strike.id, index, "down"));
    const shotAt = shielded ? domeEdgeOf(way, dome) : lost.has(index) ? (tesla ? near : (aircraft ? 0.34 : 0.48) + (aircraft ? 0.5 : 0.4) * chance(strike.id, index, "down")) : null;
    // And what shoots it down: from the ground on the defenders' side of where it is met.
    let interceptor = null;
    if (shotAt !== null && tesla) {
      // The coil stands near what it guards, and its lightning leaps from there.
      const [least, most] = TESLA.coilKm;
      const base = placeFrom(lands, chance(strike.id, index, "coil bearing") * 360, least + (most - least) * chance(strike.id, index, "coil off"));
      interceptor = { kind: "tesla", from: [base[0], base[1]], seconds: TESLA.charges, seed: `${strike.id}|${index}` };
    } else if (shotAt !== null && !shielded) {
      const met = way(shotAt);
      const under = way(Math.min(1, shotAt + Math.min(1 - shotAt, INTERCEPTOR_KM_MOST / km)));
      const base = placeFrom(under, chance(strike.id, index, "interceptor bearing") * 360, 6 + 26 * chance(strike.id, index, "interceptor off"));
      interceptor = { from: [base[0], base[1]], seconds: clamp(INTERCEPTOR_SECONDS[0] + rangeKm(base, met) / 1600, INTERCEPTOR_SECONDS[0], INTERCEPTOR_SECONDS[1]) };
    }
    units.push({
      index,
      start,
      flight,
      down: shotAt,
      // { from: [lng, lat], seconds }: where what brings it down leaves the ground, and how long it takes to meet it.
      interceptor,
      // (The dome it breaks on, when it is a shield dome that stops it.)
      dome: shielded ? dome : null,
      way,
      height,
      lands,
    });
  }
  const through = units.filter((entry) => entry.down === null);
  // The aircraft that lets a nuclear bomb go: the first of them to get there.
  const bomber = aircraft && nuclear && through.length > 0 ? through.reduce((first, entry) => (entry.start < first.start ? entry : first)).index : -1;
  const last = units.reduce((latest, entry) => Math.max(latest, entry.start + entry.flight * (aircraft ? FLIES_ON : 1)), 0);
  return {
    id: strike.id,
    weapon: strike.weapon,
    nuclear,
    aircraft,
    cloud: aircraft ? "" : cloudOf(strike.weapon),
    gravity: !aircraft && isGravity(strike.weapon),
    prank: !aircraft && isPrank(strike.weapon),
    paratroopers: isParatroopers(strike.weapon),
    flat: flat === true,
    from: [from[0], from[1]],
    to: [to[0], to[1]],
    km,
    count,
    shown,
    down,
    gapKm: gap,
    units,
    bomber,
    hits: through.length > 0,
    // (Long enough for the last blast to be seen out, and for what was shot down to have fallen.)
    lasts: last + Math.max(through.length > 0 ? (isParatroopers(strike.weapon) ? CHUTES.falls + CHUTES.stay : nuclear ? NUCLEAR.glowFor : isGravity(strike.weapon) && !aircraft ? GRAVITY_LASTS : isPrank(strike.weapon) && !aircraft ? PRANK.lasts : cloudOf(strike.weapon) && !aircraft ? CLOUD_LASTS + (cloudOf(strike.weapon) === "phosphorus" ? CLOUD.smokeAfter : 0) : 1.8) : 1.2, down > 0 ? AFTER_INTERCEPTION : 0),
  };
};

// A beam laid out: each of those shown comes down a straight way from high
// over the side it was fired from (on a flat map, from that side) onto a place
// a little off the one aimed at, one after another. Each unit's `flight` is the
// time from its first glow to the end of its hold; `down`, for one that is
// deflected, is where along its way the shield stops it.
const planBeam = (strike, { from, to, km, flat, kmPerPixel }) => {
  const count = Math.max(1, Math.round(Number(strike.count) || 1));
  const shown = Math.min(BEAMS_SHOWN_MOST, count);
  const wanted = Math.max(0, Math.min(count, Math.round(Number(strike.down) || 0)));
  const down = wanted >= count ? shown : wanted === 0 ? 0 : clamp(Math.round((wanted * shown) / count), 1, Math.max(1, shown - 1));
  const lost = fallen(shown, down);
  const looked = Number.isFinite(kmPerPixel) && kmPerPixel > 0 ? kmPerPixel : 0;
  // (From the side it was fired from; straight down from the north when it was fired from where it lands.)
  const side = km > 1 ? bearingOf(to, from) : 0;
  const slant = Math.max(BEAM.slantKm, BEAM.slantPx * looked);
  const flight = BEAM.gathers + BEAM.drops + BEAM.holds;
  const high = flat ? 0 : BEAM.orbitKm;
  const units = [];
  for (let index = 0; index < shown; index += 1) {
    const lands = placeFrom(to, chance(strike.id, index, "bearing") * 360, BEAM.spreadKm * Math.sqrt(chance(strike.id, index, "off")) * (shown > 1 ? 1 : 0));
    const top = placeFrom(lands, side + (chance(strike.id, index, "slant") - 0.5) * 24, slant);
    units.push({
      index,
      start: index * BEAM.gap,
      flight,
      down: lost.has(index) ? BEAM_STOPPED_AT : null,
      interceptor: null,
      way: bentWay(top, lands, 0),
      height: (at) => high * (1 - clamp(at, 0, 1)),
      lands,
    });
  }
  const through = units.filter((entry) => entry.down === null);
  const last = units.reduce((latest, entry) => Math.max(latest, entry.start + entry.flight + BEAM.fades), 0);
  return {
    id: strike.id,
    weapon: strike.weapon,
    nuclear: false,
    aircraft: false,
    beam: true,
    flat: flat === true,
    from: [from[0], from[1]],
    to: [to[0], to[1]],
    km,
    count,
    shown,
    down,
    gapKm: 0,
    units,
    bomber: -1,
    hits: through.length > 0,
    // (Long enough for the last scorch to cool, or for the last ripple on a shield to die away.)
    lasts: last + (through.length > 0 ? BEAM.scorchFor : 1.2),
  };
};

// A pulse laid out: each of those shown bursts high over a place a little off
// the one aimed at, one after another. It does not travel, so `way` stands
// still over where it bursts; `height` is how high it bursts; `down`, for one
// that is stopped, is the share of its reach where the shield holds it.
const planPulse = (strike, { from, to, km, flat }) => {
  const count = Math.max(1, Math.round(Number(strike.count) || 1));
  const shown = Math.min(PULSES_SHOWN_MOST, count);
  const wanted = Math.max(0, Math.min(count, Math.round(Number(strike.down) || 0)));
  const down = wanted >= count ? shown : wanted === 0 ? 0 : clamp(Math.round((wanted * shown) / count), 1, Math.max(1, shown - 1));
  const lost = fallen(shown, down);
  const high = flat ? 0 : PULSE.burstKm;
  const flight = PULSE.gathers + PULSE.flash;
  const units = [];
  for (let index = 0; index < shown; index += 1) {
    const lands = placeFrom(to, chance(strike.id, index, "bearing") * 360, PULSE.spreadKm * Math.sqrt(chance(strike.id, index, "off")) * (shown > 1 ? 1 : 0));
    units.push({
      index,
      start: index * PULSE.gap,
      flight,
      down: lost.has(index) ? PULSE.stoppedAt : null,
      interceptor: null,
      way: () => lands,
      height: () => high,
      lands,
    });
  }
  const through = units.filter((entry) => entry.down === null);
  const lastStart = units.reduce((latest, entry) => Math.max(latest, entry.start), 0);
  // (Long enough for the last place's lights to come back, or for the last ripple on a shield to die away.)
  const rings = PULSE.flash + (PULSE.rings - 1) * PULSE.ringGap + PULSE.ringFor;
  const lasts = lastStart + PULSE.gathers + (through.length > 0 ? Math.max(rings, PULSE.flash + PULSE.darkFor + PULSE.wakes + PULSE.lit) : rings + 0.6);
  return {
    id: strike.id,
    weapon: strike.weapon,
    nuclear: false,
    aircraft: false,
    beam: false,
    pulse: true,
    flat: flat === true,
    from: [from[0], from[1]],
    to: [to[0], to[1]],
    km,
    count,
    shown,
    down,
    gapKm: 0,
    units,
    bomber: -1,
    hits: through.length > 0,
    lasts,
  };
};

// A reality tear laid out: each of those shown opens at a place a little off
// the one aimed at, one after another, its rift lying the way of its own
// `axis` (degrees from north). `down`, for one that is stopped, is how far it
// gapes before it is stitched shut.
const planTear = (strike, { from, to, km, flat }) => {
  const count = Math.max(1, Math.round(Number(strike.count) || 1));
  const shown = Math.min(TEAR.most, count);
  const wanted = Math.max(0, Math.min(count, Math.round(Number(strike.down) || 0)));
  const down = wanted >= count ? shown : wanted === 0 ? 0 : clamp(Math.round((wanted * shown) / count), 1, Math.max(1, shown - 1));
  const lost = fallen(shown, down);
  const units = [];
  for (let index = 0; index < shown; index += 1) {
    const lands = placeFrom(to, chance(strike.id, index, "bearing") * 360, TEAR.spreadKm * Math.sqrt(chance(strike.id, index, "off")) * (shown > 1 ? 1 : 0));
    units.push({
      index,
      start: index * TEAR.gap,
      flight: TEAR_OPENS,
      down: lost.has(index) ? TEAR.stoppedAt : null,
      interceptor: null,
      axis: chance(strike.id, index, "axis") * 180,
      way: () => lands,
      height: () => 0,
      lands,
    });
  }
  const through = units.filter((entry) => entry.down === null);
  const lasts = units.reduce((latest, entry) => Math.max(latest, entry.start + (entry.down === null ? TEAR_LASTS : TEAR_STOPPED_LASTS)), 0);
  return {
    id: strike.id,
    weapon: strike.weapon,
    nuclear: false,
    aircraft: false,
    beam: false,
    pulse: false,
    tear: true,
    flat: flat === true,
    from: [from[0], from[1]],
    to: [to[0], to[1]],
    km,
    count,
    shown,
    down,
    gapKm: 0,
    units,
    bomber: -1,
    hits: through.length > 0,
    lasts,
  };
};

// A drone swarm laid out. Each drone has its own way (bowed a little to one
// side or the other, so the swarm braids), sets off a moment after the last,
// and arrives on its ring at its own place round it; then circles (one ring
// one way, the other the other) and dives on a place of its own near the
// target. Each unit's `flight` is its way there; `circle` how long it circles;
// `down`, for one shot down, the share of its way where it is.
const planSwarm = (strike, { from, to, km, flat, dome = null }) => {
  const count = Math.max(1, Math.round(Number(strike.count) || 1));
  // Its form: a swarm, one drone alone, or a wave of them.
  const form = strike.weapon === "drone swarm" ? "swarm" : count === 1 ? "single" : "wave";
  const shown = form === "swarm" ? (count < SWARM.least ? SWARM.one : Math.min(SWARM.most, count)) : Math.min(DRONE_WAVE.most, count);
  const wanted = Math.max(0, Math.min(count, Math.round(Number(strike.down) || 0)));
  const down = wanted >= count ? shown : wanted === 0 ? 0 : clamp(Math.round((wanted * shown) / count), 1, shown - 1);
  const lost = fallen(shown, down);
  const [least, perKm, most] = SWARM.seconds;
  const flight = clamp(least + km / perKm, least, most);
  const high = flat ? 0 : SWARM.highKm;
  const units = [];
  for (let index = 0; index < shown; index += 1) {
    const bend = (chance(strike.id, index, "bend") - 0.5) * 2 * SWARM.bend;
    const way = bentWay(from, to, bend);
    const shot = lost.has(index);
    const shielded = shot && domeOver(dome, to);
    units.push({
      index,
      start: form === "swarm" ? SWARM.launch * chance(strike.id, index, "start") : Math.max(0, index + 0.2 * (chance(strike.id, index, "start") - 0.5)) * DRONE_WAVE.gap,
      // (A swarm's drones each keep a pace of their own; a wave's keep one pace, so that they hit in turn.)
      flight: flight * (form === "swarm" ? 0.92 + 0.16 * chance(strike.id, index, "pace") : 1),
      down: shielded ? Math.min(0.97, domeEdgeOf(way, dome)) : shot ? 0.72 + 0.22 * chance(strike.id, index, "shot") : null,
      dome: shielded ? dome : null,
      interceptor: null,
      way,
      height: () => high,
      lands: placeFrom(to, chance(strike.id, index, "hitBearing") * 360, chance(strike.id, index, "hitAway")),
      // Where on its ring it comes in, which ring, how long it circles, how it weaves.
      ring: chance(strike.id, index, "ring") * 360,
      turning: index % 2 === 0 ? 1 : -1,
      circle: form === "swarm" ? SWARM.circles[0] + (SWARM.circles[1] - SWARM.circles[0]) * chance(strike.id, index, "circle") : 0,
      weave: [0.8 + 1.4 * chance(strike.id, index, "weaveBeat"), chance(strike.id, index, "weavePhase") * Math.PI * 2],
      blink: chance(strike.id, index, "blink"),
    });
  }
  const ended = (entry) => entry.start + entry.flight * (entry.down ?? 1) + (entry.down === null ? (form === "swarm" ? entry.circle + SWARM.dives : 0) + SWARM.blast : 1.2);
  const through = units.filter((entry) => entry.down === null);
  return {
    id: strike.id,
    weapon: strike.weapon,
    nuclear: false,
    aircraft: false,
    beam: false,
    pulse: false,
    swarm: true,
    form,
    flat: flat === true,
    from: [from[0], from[1]],
    to: [to[0], to[1]],
    km,
    count,
    shown,
    down,
    gapKm: 0,
    units,
    bomber: -1,
    hits: through.length > 0,
    lasts: units.reduce((latest, entry) => Math.max(latest, ended(entry)), 0) + 0.2,
  };
};

// A rocket launch laid out: a rocket (a unit) for each of as many as are
// drawn, each going up a while after the last from the launch site (its
// target; its own `from` when it names none), each leaning a little its own way.
//
// An ANTI-SATELLITE STRIKE goes up the same way, from where it is fired (its
// `from`), leaning toward the satellite it is fired at (its target, which on
// the map is where that satellite went up from), and bursts in a flash and a
// spray of debris at the top of its climb instead of going on into orbit.
const planLaunch = (strike, { from, to, km, flat }) => {
  const count = Math.max(1, Math.round(Number(strike.count) || 1));
  const shown = Math.min(LAUNCH.most, count);
  const asat = isAntiSatellite(strike.weapon);
  const pad = asat || !Array.isArray(to) ? [from[0], from[1]] : [to[0], to[1]];
  // Which way it leans: east, as launches go, or toward the satellite it is fired at.
  const aim = asat && Array.isArray(to) && rangeKm(from, to) > 1 ? bearingOf(from, to) : 90;
  const units = [];
  for (let index = 0; index < shown; index += 1) {
    units.push({
      index,
      start: index * LAUNCH.gap,
      flight: LAUNCH.lights + LAUNCH.climbs,
      down: null,
      interceptor: null,
      bearing: aim + (chance(strike.id, index, "lean") - 0.5) * (asat ? 10 : 24),
      way: () => pad,
      height: () => 0,
      lands: pad,
    });
  }
  const last = units.reduce((latest, entry) => Math.max(latest, entry.start), 0);
  return {
    id: strike.id,
    weapon: strike.weapon,
    nuclear: false,
    aircraft: false,
    beam: false,
    pulse: false,
    launch: true,
    asat,
    flat: flat === true,
    from: pad,
    to: pad,
    km,
    count,
    shown,
    down: 0,
    gapKm: 0,
    units,
    bomber: -1,
    hits: true,
    lasts: last + Math.max(LAUNCH.lights + LAUNCH.climbs + LAUNCH.topLasts, LAUNCH.smokes),
  };
};

// A firework display laid out: its shells, each with when it goes up, where
// over the place it bursts, its kind (round, ring or willow) and colours, and
// whether it crackles as it dies. The last few are its finale, together.
const planFireworks = (strike, { to, km, flat }) => {
  const count = Math.max(1, Math.round(Number(strike.count) || 1));
  const shown = count < 4 ? FIREWORKS.one : Math.min(FIREWORKS.most, count);
  const finale = Math.min(FIREWORKS.finale, Math.floor(shown / 3));
  const main = shown - finale;
  const shells = [];
  for (let index = 0; index < shown; index += 1) {
    const pick = (what, list) => list[Math.floor(chance(strike.id, index, what) * list.length) % list.length];
    const inFinale = index >= main;
    const kind = pick("kind", ["round", "round", "ring", "willow"]);
    shells.push({
      index,
      start: inFinale ? main * FIREWORKS.gap + 0.6 + (index - main) * 0.12 : index * FIREWORKS.gap * (0.75 + 0.5 * chance(strike.id, index, "gap")),
      bearing: chance(strike.id, index, "where") * 360,
      away: Math.sqrt(chance(strike.id, index, "away")),
      high: 0.75 + 0.35 * chance(strike.id, index, "high"),
      wide: (inFinale ? 1.25 : 0.8 + 0.4 * chance(strike.id, index, "wide")) * (kind === "willow" ? 1.15 : 1),
      kind,
      colour: kind === "willow" ? FESTIVE[0] : pick("colour", FESTIVE),
      second: pick("second", FESTIVE),
      crackles: chance(strike.id, index, "crackles") < 0.4,
      turned: chance(strike.id, index, "turned") * 360,
    });
  }
  const last = shells.reduce((latest, shell) => Math.max(latest, shell.start), 0);
  return {
    id: strike.id,
    weapon: strike.weapon,
    nuclear: false,
    aircraft: false,
    beam: false,
    pulse: false,
    fireworks: true,
    flat: flat === true,
    from: [to[0], to[1]],
    to: [to[0], to[1]],
    km,
    count,
    shown,
    down: 0,
    gapKm: 0,
    shells,
    units: shells.map((shell) => ({ index: shell.index, start: shell.start, flight: FIREWORKS.rises, down: null, interceptor: null, way: () => to, height: () => 0, lands: to })),
    bomber: -1,
    hits: true,
    lasts: last + FIREWORKS.rises + FIREWORKS.burns * 1.6 + 0.3,
  };
};

// A laser strike laid out: a beam (a unit) for each of as many as are drawn,
// each firing a while after the last, each cutting across the target at its
// own angle; the ones stopped are the last to fire.
const planLaser = (strike, { from, to, km, flat }) => {
  const count = Math.max(1, Math.round(Number(strike.count) || 1));
  const shown = Math.min(LASER.most, count);
  const wanted = Math.max(0, Math.min(count, Math.round(Number(strike.down) || 0)));
  const down = wanted >= count ? shown : wanted === 0 ? 0 : clamp(Math.round((wanted * shown) / count), 1, shown - 1);
  const way = bentWay(from, to, 0);
  const units = [];
  for (let index = 0; index < shown; index += 1) {
    const stopped = index >= shown - down;
    units.push({
      index,
      start: index * LASER.gap,
      flight: LASER.locks + LASER.charges,
      down: stopped ? LASER.stoppedAt : null,
      interceptor: null,
      way,
      height: () => 0,
      lands: to,
      // (Its cut: across the target at an angle of its own, through it.)
      cut: chance(strike.id, index, "cut") * 180,
    });
  }
  const last = units.reduce((latest, entry) => Math.max(latest, entry.start), 0);
  const hits = units.some((entry) => entry.down === null);
  return {
    id: strike.id,
    weapon: strike.weapon,
    nuclear: false,
    aircraft: false,
    beam: false,
    pulse: false,
    laser: true,
    flat: flat === true,
    from: [from[0], from[1]],
    to: [to[0], to[1]],
    km,
    count,
    shown,
    down,
    gapKm: 0,
    units,
    bomber: -1,
    hits,
    lasts: last + LASER.locks + LASER.charges + LASER.burns + (hits ? LASER.cools : 1),
  };
};

// A titan strike laid out: a pair of beams (one from each eye) for each volley,
// the stopped volleys last; each pair cuts the same way, side by side.
const planTitan = (strike, { from, to, km, flat }) => {
  const count = Math.max(1, Math.round(Number(strike.count) || 1));
  const volleys = Math.min(TITAN.most, count);
  const wanted = Math.max(0, Math.min(count, Math.round(Number(strike.down) || 0)));
  const down = wanted >= count ? volleys : wanted === 0 ? 0 : clamp(Math.round((wanted * volleys) / count), 1, volleys - 1);
  const way = bentWay(from, to, 0);
  // (The beams lock on while it powers up, and burn once it has.)
  const first = Math.max(0, TITAN.looms + TITAN.powers - LASER.locks - LASER.charges);
  const units = [];
  for (let volley = 0; volley < volleys; volley += 1) {
    const cut = chance(strike.id, volley, "cut") * 180;
    const stopped = volley >= volleys - down;
    for (const eye of [-1, 1]) {
      units.push({ index: units.length, volley, eye, start: first + volley * TITAN.volleyGap, flight: LASER.locks + LASER.charges, down: stopped ? LASER.stoppedAt : null, interceptor: null, way, height: () => 0, lands: to, cut });
    }
  }
  const lastBurns = first + (volleys - 1) * TITAN.volleyGap + LASER.locks + LASER.charges + LASER.burns;
  const hits = units.some((entry) => entry.down === null);
  return {
    id: strike.id,
    weapon: strike.weapon,
    nuclear: false,
    aircraft: false,
    beam: false,
    pulse: false,
    titan: true,
    flat: flat === true,
    from: [from[0], from[1]],
    to: [to[0], to[1]],
    km,
    count,
    shown: volleys,
    down,
    gapKm: 0,
    units,
    bomber: -1,
    hits,
    // (When its eyes go dark, and when it is gone.)
    dims: lastBurns,
    leaves: lastBurns + TITAN.stands + TITAN.fades,
    lasts: Math.max(lastBurns + TITAN.stands + TITAN.fades, lastBurns + (hits ? LASER.cools : 1)),
  };
};

// Whether a shield dome stands over a place.
const domeOver = (dome, place) => Boolean(dome && Array.isArray(dome.centre) && dome.km > 0 && rangeKm(dome.centre, place) <= dome.km);
// The share of a way where it comes to a dome's edge (the first place on it within the dome), or near its end.
const domeEdgeOf = (way, dome) => {
  for (let step = 0; step <= 200; step += 1) {
    if (rangeKm(way(step / 200), dome.centre) > dome.km) continue;
    if (step === 0) return 0.05;
    // (Then halved down to the edge itself.)
    let outside = (step - 1) / 200;
    let inside = step / 200;
    for (let half = 0; half < 16; half += 1) {
      const middle = (outside + inside) / 2;
      if (rangeKm(way(middle), dome.centre) <= dome.km) inside = middle;
      else outside = middle;
    }
    return Math.max(0.05, inside);
  }
  return 0.97;
};

// A shield dome laid out over the place it covers. It stands at least
// DOME.stands, or as long as it is asked to (while the turn's strikes play).
const planDome = (strike, { to, km, flat, kmPerPixel, standsFor }) => {
  const stands = Math.max(DOME.stands, Number(standsFor) || 0);
  const wide = domeKm(kmPerPixel);
  return {
    id: strike.id,
    weapon: strike.weapon,
    nuclear: false,
    aircraft: false,
    beam: false,
    pulse: false,
    domed: true,
    flat: flat === true,
    from: [to[0], to[1]],
    to: [to[0], to[1]],
    km,
    count: 1,
    shown: 1,
    down: 0,
    gapKm: 0,
    units: [{ index: 0, start: 0, flight: DOME.rises, down: null, interceptor: null, way: () => to, height: () => 0, lands: to }],
    bomber: -1,
    hits: true,
    dome: { centre: [to[0], to[1]], km: wide },
    stands,
    lasts: DOME.rises + stands + DOME.sinks,
  };
};

// Lays out the strikes a turn tells of, to be played one after another
// `between` seconds apart: its shield domes first, each standing until the
// last of the others has played out, and each of the others told of a dome
// another side raised over the place it strikes. `endsOf(strike)` is its two
// places, { from, to }, each [lng, lat] or null. Returns [{ plan, after }]:
// each plan and how long after the first it is set going (s).
export const planTurnStrikes = (list, endsOf, { flat = false, kmPerPixel = 0, between = 0.7 } = {}) => {
  const fold = (text) => String(text ?? "").trim().toLowerCase();
  const laid = (Array.isArray(list) ? list : []).map((strike) => ({ strike, ends: endsOf(strike) ?? {} })).filter(({ ends }) => ends.from && ends.to);
  const shields = laid.filter(({ strike }) => isShield(strike.weapon));
  const others = laid.filter(({ strike }) => !isShield(strike.weapon));
  const wide = domeKm(kmPerPixel);
  const domes = shields.map(({ strike, ends }) => ({ owner: fold(strike.owner), centre: ends.to, km: wide }));
  const played = [];
  others.forEach(({ strike, ends }, index) => {
    const dome = domes.find((entry) => entry.owner !== fold(strike.owner) && rangeKm(entry.centre, ends.to) <= entry.km) ?? null;
    const plan = planStrike(strike, { ...ends, flat, kmPerPixel, dome: dome ? { centre: dome.centre, km: dome.km } : null });
    if (plan) played.push({ plan, after: (shields.length + index) * between });
  });
  const lastOut = played.reduce((latest, entry) => Math.max(latest, entry.after + entry.plan.lasts), 0);
  const raised = shields.map(({ strike, ends }, index) => {
    const after = index * between;
    const plan = planStrike(strike, { ...ends, flat, kmPerPixel, standsFor: lastOut - after - DOME.rises + 0.5 });
    return plan ? { plan, after } : null;
  }).filter(Boolean);
  return [...raised, ...played];
};


// ---- what is seen of it at a moment --------------------------------------------------------

// A ring on the ground round a place, as the points of a ribbon.
export const ringOf = (centre, km, height = 2) => {
  const points = [];
  for (let step = 0; step <= 48; step += 1) {
    const [lng, lat] = placeFrom(centre, (step * 360) / 48, km);
    points.push([lng, lat, height]);
  }
  return points;
};

// A ring spreading over the ground: pale, with a wider ring of fire's colour
// under it so that it is seen on pale ground as on dark.
const waveRing = (items, at, km, width, alpha, height = 2) => {
  const points = ringOf(at, km, height);
  items.ribbons.push({ points, width: width * 2 + 1, colour: COLOURS.fire, from: alpha * 0.5, to: alpha * 0.5 });
  items.ribbons.push({ points, width, colour: COLOURS.wave, from: alpha, to: alpha });
};

// (`least` px of the screen is the least anything of a blast is drawn, however far out the map is.)
const nuclearBlast = (items, at, since, kmPerPixel) => {
  if (since < 0) return;
  const atLeast = (km, pixels) => Math.max(km, pixels * kmPerPixel);
  // The flash, seen from far off whatever the map's scale.
  if (since < 1.5) items.points.push({ at: [at[0], at[1], 4], size: 34 + 64 * easeOut(since / 0.45), shape: 2, colour: COLOURS.flash, alpha: 1 - clamp((since - 0.25) / 1.25, 0, 1) });
  if (since < NUCLEAR.fireFor) {
    const grown = easeOut(since / 0.7);
    const most = atLeast(NUCLEAR.fire, NUCLEAR.firePx);
    items.discs.push({ centre: at, km: most * (0.16 + 0.84 * grown), colour: since < 0.5 ? COLOURS.flash : COLOURS.fire, alpha: 0.9 * (1 - clamp(since / NUCLEAR.fireFor, 0, 1)) });
  }
  if (since < NUCLEAR.glowFor) items.discs.push({ centre: at, km: atLeast(NUCLEAR.glow, NUCLEAR.glowPx), colour: COLOURS.glow, alpha: 0.5 * (1 - since / NUCLEAR.glowFor) });
  if (since < NUCLEAR.waveFor) {
    const gone = since / NUCLEAR.waveFor;
    waveRing(items, at, Math.max(1, atLeast(NUCLEAR.wave, NUCLEAR.wavePx) * easeOut(gone)), 3.4, (1 - gone) * (1 - gone));
  }
  const later = since - 0.42;
  if (later > 0 && later < NUCLEAR.secondFor) {
    const gone = later / NUCLEAR.secondFor;
    waveRing(items, at, Math.max(1, atLeast(NUCLEAR.second, NUCLEAR.secondPx) * easeOut(gone)), 1.8, 0.55 * (1 - gone));
  }
};
const burst = (items, at, since, kmPerPixel, scale = 1) => {
  if (since < 0) return;
  const atLeast = (km, pixels) => Math.max(km, pixels * kmPerPixel) * scale;
  if (since < BURST.fireFor) {
    const left = 1 - since / BURST.fireFor;
    items.points.push({ at: [at[0], at[1], 1], size: (9 + 16 * easeOut(since / 0.25)) * scale, shape: 2, colour: since < 0.2 ? COLOURS.flash : COLOURS.fire, alpha: left });
    items.discs.push({ centre: at, km: atLeast(BURST.fire, BURST.firePx) * (0.34 + 0.66 * easeOut(since / 0.4)), colour: COLOURS.fire, alpha: 0.75 * left });
  }
  if (since < BURST.waveFor) {
    const gone = since / BURST.waveFor;
    waveRing(items, at, Math.max(0.5, atLeast(BURST.wave, BURST.wavePx) * easeOut(gone)), 1.6, 0.7 * (1 - gone), 1);
  }
};
// Where a cloud missile lands: a small pop, then its cloud billowing out and
// drifting with the wind (one wind for the whole strike), made of puffs that
// each grow and wander a little; it hangs, then thins away. Under a red one,
// embers flicker on the ground while it burns.
const cloudOver = (items, plan, entry, at, since, kmPerPixel) => {
  if (since < 0) return;
  const kind = plan.cloud;
  // (A pop, not a blast: what it carries is the cloud. White phosphorus pops in the air and rains down.)
  if (kind === "phosphorus") {
    phosphorusRain(items, plan, entry, at, since, kmPerPixel);
    since -= CLOUD.smokeAfter;
    if (since < 0) return;
  } else burst(items, at, since, kmPerPixel, 0.55);
  const body = COLOURS[kind];
  const heart = COLOURS[`${kind}Heart`];
  const wide = Math.max(CLOUD.km, CLOUD.px * kmPerPixel);
  const wind = chance(plan.id, 0, "wind") * 360;
  const drift = Math.max(CLOUD.driftKm, CLOUD.driftPx * kmPerPixel) * clamp(since / CLOUD_LASTS, 0, 1);
  const grown = easeOut(since / CLOUD.grows);
  const thinning = since - CLOUD.grows - CLOUD.hangs;
  const left = thinning < 0 ? 1 : 1 - clamp(thinning / CLOUD.thins, 0, 1);
  if (left <= 0) return;
  const thick = CLOUD.thickest[kind] * left * Math.min(1, since / 0.35);
  const centre = placeFrom(at, wind, drift);
  for (let puff = 0; puff < CLOUD.puffs; puff += 1) {
    const key = entry.index * 100 + puff;
    // Each puff sits a little off the middle, farther downwind the later it is, and swells as it goes.
    const away = wide * 0.55 * Math.sqrt(chance(plan.id, key, "puffAway")) * grown;
    const bearing = wind + (chance(plan.id, key, "puffBearing") - 0.5) * 300;
    const wander = Math.sin(since * (0.6 + chance(plan.id, key, "puffWander")) + puff) * wide * 0.05;
    const where = placeFrom(placeFrom(centre, bearing, away), wind + 90, wander);
    const size = wide * (0.3 + 0.25 * chance(plan.id, key, "puffSize")) * (0.35 + 0.65 * grown);
    items.discs.push({ centre: where, km: Math.max(0.5, size), colour: body, alpha: thick * (0.55 + 0.3 * chance(plan.id, key, "puffThick")) });
  }
  // Its heart, thickest where it came out.
  items.discs.push({ centre: placeFrom(at, wind, drift * 0.5), km: Math.max(0.5, wide * 0.32 * (0.4 + 0.6 * grown)), colour: heart, alpha: thick * 0.8 });
  if (kind !== "incendiary" && kind !== "phosphorus") return;
  const spark = kind === "phosphorus" ? COLOURS.phosphorusSpark : COLOURS.ember;
  for (let ember = 0; ember < CLOUD.embers; ember += 1) {
    const key = entry.index * 100 + ember;
    const where = placeFrom(at, chance(plan.id, key, "emberBearing") * 360, wide * 0.45 * Math.sqrt(chance(plan.id, key, "emberAway")));
    const flicker = 0.55 + 0.45 * Math.sin(since * (7 + 5 * chance(plan.id, key, "emberBeat")) + ember * 2.1);
    items.points.push({ at: [where[0], where[1], 2], size: 7 + 6 * chance(plan.id, key, "emberSize"), shape: 0, colour: spark, alpha: 0.9 * flicker * left * Math.min(1, since / 0.5), what: "ember" });
  }
};

// White phosphorus bursting above where it lands: a white flash in the air,
// then burning streamers arcing down and out from it, each a white-hot head
// trailing white smoke that hangs a moment after it has fallen.
const phosphorusRain = (items, plan, entry, at, since, kmPerPixel) => {
  const high = CLOUD.burstKm;
  if (since < 0.6) items.points.push({ at: [at[0], at[1], high], size: 14 + 40 * easeOut(since / 0.25), shape: 2, colour: COLOURS.phosphorusSpark, alpha: 1 - since / 0.6, what: "phosphorus" });
  const smokeFor = CLOUD.falls + 1.4;
  if (since > smokeFor) return;
  const wide = Math.max(CLOUD.km, CLOUD.px * kmPerPixel);
  for (let streamer = 0; streamer < CLOUD.streamers; streamer += 1) {
    const key = entry.index * 100 + streamer;
    const ends = placeFrom(at, (streamer / CLOUD.streamers) * 360 + 25 * chance(plan.id, key, "streamerTurn"), wide * CLOUD.streamerReach * (0.5 + 0.5 * chance(plan.id, key, "streamerReach")));
    const fall = CLOUD.falls * (0.8 + 0.4 * chance(plan.id, key, "streamerFall"));
    const gone = clamp(since / fall, 0, 1);
    // Out fast, then down: each bows over like a willow branch.
    const along = (part) => {
      const out = easeOut(part);
      return [at[0] + (ends[0] - at[0]) * out, at[1] + (ends[1] - at[1]) * out, high * (1 - part * part)];
    };
    const points = [];
    for (let step = 0; step <= 10; step += 1) points.push(along((gone * step) / 10));
    const fade = since < fall ? 1 : 1 - clamp((since - fall) / 1.4, 0, 1);
    items.ribbons.push({ points, width: 6, colour: COLOURS.phosphorus, from: 0.35 * fade, to: 0.8 * fade, what: "phosphorus" });
    if (gone < 1) items.points.push({ at: along(gone), size: 9, shape: 2, colour: COLOURS.phosphorusSpark, alpha: 1, what: "phosphorus" });
  }
};

// A ring round a place drawn bright, with a wider glow under it.
const glowRing = (items, at, km, width, alpha, { colour = COLOURS.voidRim, glow = COLOURS.voidGlow, what = "gravity" } = {}) => {
  if (!(km > 0) || !(alpha > 0)) return;
  const points = ringOf(at, km, 2);
  items.ribbons.push({ points, width: width * 3 + 2, colour: glow, from: alpha * 0.45, to: alpha * 0.45, what });
  items.ribbons.push({ points, width, colour, from: alpha, to: alpha, what });
};
// Arcs of a ring turning round a place: `count` of them, each `span` degrees.
const turningArcs = (items, at, km, turned, count, span, width, alpha, colour, what = "gravity") => {
  for (let arc = 0; arc < count; arc += 1) {
    const points = [];
    for (let step = 0; step <= 10; step += 1) {
      const there = placeFrom(at, turned + (arc * 360) / count + (step * span) / 10, km);
      points.push([there[0], there[1], 2]);
    }
    items.ribbons.push({ points, width, colour, from: 0, to: alpha, what });
  }
};
// Where a gravity bomb has landed, `since` after.
const gravityBlast = (items, plan, entry, at, since, kmPerPixel) => {
  if (since < 0) return;
  const atLeast = (km, pixels) => Math.max(km, pixels * kmPerPixel);
  const pull = atLeast(GRAVITY.pullKm, GRAVITY.pullPx);
  const core = atLeast(GRAVITY.coreKm, GRAVITY.corePx);
  const key = (index, what) => chance(plan.id, entry.index * 1000 + index, what);
  const snap = GRAVITY_SNAP;
  if (since < snap) {
    const pulling = clamp(since / GRAVITY.collapse, 0, 1);
    const held = since > GRAVITY.collapse;
    // The first spark where it strikes.
    if (since < 0.3) items.points.push({ at: [at[0], at[1], 2], size: 14 + 30 * easeOut(since / 0.12), shape: 2, colour: COLOURS.flash, alpha: 1 - since / 0.3, what: "gravity" });
    // The ground round it darkens as it is pulled, and the dark draws in.
    items.discs.push({ centre: at, km: pull * (1.25 - 0.35 * pulling), colour: COLOURS.void, alpha: 0.55 * easeOut(since / 0.6) });
    items.discs.push({ centre: at, km: pull * 0.6, colour: COLOURS.void, alpha: 0.35 * pulling });
    // Rings of light crushing inward, one after another, brighter as they close.
    for (let ring = 0; ring < GRAVITY.rings; ring += 1) {
      const begun = since - 0.08 - ring * 0.3;
      const closes = 0.75;
      if (begun < 0 || begun > closes) continue;
      const gone = begun / closes;
      glowRing(items, at, core + (pull * 1.2 - core) * (1 - gone * gone), 1.5 + 2.5 * gone, 0.25 + 0.7 * gone);
    }
    // The lights round it torn loose and dragged in on spiralling trails, faster the nearer they come.
    for (let light = 0; light < GRAVITY.debris; light += 1) {
      const from = pull * (0.45 + 0.75 * Math.sqrt(key(light, "far")));
      const bearing = key(light, "bearing") * 360;
      const begins = 0.15 + 0.7 * key(light, "loose");
      const where = (moment) => {
        const drawn = clamp((moment - begins) / (GRAVITY.collapse - begins), 0, 1) ** 2.2;
        return placeFrom(at, bearing + 220 * drawn, core * 0.6 + (from - core * 0.6) * (1 - drawn));
      };
      const now = where(since);
      const loose = since > begins;
      if (loose && since < GRAVITY.collapse) {
        const trail = [];
        for (let step = 8; step >= 0; step -= 1) {
          const back = where(Math.max(begins, since - step * 0.045));
          trail.push([back[0], back[1], 2]);
        }
        items.ribbons.push({ points: trail, width: 2, colour: COLOURS.lights, from: 0, to: 0.85, what: "torn" });
      }
      if (since < GRAVITY.collapse) items.points.push({ at: [now[0], now[1], 2], size: loose ? 6 : 5, shape: 2, colour: loose ? COLOURS.lightCore : COLOURS.lights, alpha: loose ? 1 : 0.8, what: "torn" });
    }
    // The core: black, growing, inside a blazing rim with arcs whirling round it; trembling as it holds.
    const grown = easeOut(clamp((since - 0.25) / (GRAVITY.collapse - 0.25), 0, 1));
    if (grown > 0) {
      const tremble = held ? 1 + 0.08 * Math.sin(since * 70) : 1;
      const size = core * (0.3 + 0.7 * grown) * tremble;
      items.discs.push({ centre: at, km: size * 1.9, colour: COLOURS.voidGlow, alpha: 0.5 * grown });
      items.discs.push({ centre: at, km: size, colour: COLOURS.void, alpha: 0.98 });
      glowRing(items, at, size * 1.08, 2.5 + 2 * grown, 0.6 + 0.4 * grown);
      turningArcs(items, at, size * 1.45, since * (300 + 500 * grown), 3, 80, 3, 0.95 * grown, COLOURS.voidRim);
      turningArcs(items, at, size * 1.9, -since * 260, 4, 50, 2, 0.6 * grown, COLOURS.voidGlow);
      if (held) items.points.push({ at: [at[0], at[1], 3], size: 10 + 8 * Math.sin(since * 50), shape: 2, colour: COLOURS.voidRim, alpha: 0.9, what: "gravity" });
    }
    return;
  }
  const after = since - snap;
  // The snap: a blinding flash, the place drowned in white a moment.
  if (after < 1.1) items.points.push({ at: [at[0], at[1], 4], size: 60 + 220 * easeOut(after / 0.35), shape: 2, colour: COLOURS.flash, alpha: 1 - clamp(after / 1.1, 0, 1), what: "gravity" });
  if (after < 0.8) items.discs.push({ centre: at, km: pull * (0.4 + 1.1 * easeOut(after / 0.3)), colour: after < 0.25 ? COLOURS.voidRim : COLOURS.flash, alpha: 0.9 * (1 - after / 0.8) });
  // The shock wave tearing out, a second behind it, and the ripples that roll on after.
  const wave = atLeast(GRAVITY.waveKm, GRAVITY.wavePx);
  if (after < GRAVITY.waveFor) {
    const gone = after / GRAVITY.waveFor;
    glowRing(items, at, Math.max(core, wave * easeOut(gone)), 8, (1 - gone) ** 1.3);
    items.discs.push({ centre: at, km: Math.max(core, wave * easeOut(gone)), colour: COLOURS.voidGlow, alpha: 0.22 * (1 - gone) });
  }
  const second = after - 0.22;
  if (second > 0 && second < GRAVITY.waveFor) {
    const gone = second / GRAVITY.waveFor;
    glowRing(items, at, Math.max(core, wave * 0.75 * easeOut(gone)), 2.5, 0.7 * (1 - gone));
  }
  for (let ripple = 0; ripple < GRAVITY.ripples; ripple += 1) {
    const begun = after - 0.6 - ripple * GRAVITY.rippleGap;
    if (begun < 0 || begun > GRAVITY.rippleFor) continue;
    const gone = begun / GRAVITY.rippleFor;
    glowRing(items, at, Math.max(core, wave * 0.9 * gone), 1.4, 0.45 * (1 - gone) * (1 - ripple * 0.15));
  }
  // Debris flung out on streaks.
  for (let light = 0; light < GRAVITY.debris; light += 1) {
    const flung = after / (0.9 + 0.6 * key(light, "fling"));
    if (flung > 1) continue;
    const bearing = key(light, "outBearing") * 360;
    const reach = pull * (0.9 + 1.1 * key(light, "outReach"));
    const head = placeFrom(at, bearing, core + reach * easeOut(flung));
    const tail = placeFrom(at, bearing, core + reach * easeOut(Math.max(0, flung - 0.32)));
    items.ribbons.push({ points: [[tail[0], tail[1], 2], [head[0], head[1], 2]], width: 4, colour: flung < 0.4 ? COLOURS.flash : COLOURS.fire, from: 0, to: 1 - flung, what: "debris" });
    items.points.push({ at: [head[0], head[1], 2], size: 9, shape: 2, colour: COLOURS.flash, alpha: 1 - flung, what: "debris" });
  }
  // The scar: black ground where it was, its rim crackling blue-white as it cools.
  if (after < GRAVITY.scarFor) {
    const left = 1 - after / GRAVITY.scarFor;
    const scar = atLeast(GRAVITY.scarKm, GRAVITY.scarPx) * (0.5 + 0.5 * easeOut(after / 0.4));
    items.discs.push({ centre: at, km: scar * 1.35, colour: COLOURS.void, alpha: 0.4 * left });
    items.discs.push({ centre: at, km: scar, colour: COLOURS.void, alpha: 0.9 * Math.min(1, left * 1.6) });
    items.discs.push({ centre: at, km: scar * 0.7, colour: COLOURS.void, alpha: 0.9 * Math.min(1, left * 1.6) });
    const crackle = 0.55 + 0.45 * Math.sin(after * 23) * Math.sin(after * 7.3);
    glowRing(items, at, scar, 2, 0.85 * left * crackle);
    turningArcs(items, at, scar * 1.12, after * 40, 5, 22, 2, 0.8 * left * (1 - crackle * 0.5), COLOURS.voidRim);
  }
};

// A place `height` (km) up over a ground place: on a globe, raised; on a flat map, leant north.
const upOver = (ground, height, flat, lean) => {
  if (!flat) return [ground[0], ground[1], height];
  const leant = placeFrom(ground, 0, height * lean);
  return [leant[0], leant[1], 2];
};
// Where a prank bomb lands, `since` after: a pop, then its confetti.
const prankBurst = (items, plan, entry, at, since, kmPerPixel) => {
  if (since < 0 || since > PRANK.lasts) return;
  const key = (index, what) => chance(plan.id, entry.index * 1000 + index, what);
  const wide = Math.max(PRANK.km, PRANK.px * kmPerPixel);
  const left = 1 - clamp((since - PRANK.lasts * 0.55) / (PRANK.lasts * 0.45), 0, 1);
  // The pop: a bright puff, gold and white, and a ring of it.
  if (since < 0.6) {
    const gone = since / 0.6;
    items.points.push({ at: [at[0], at[1], 2], size: 20 + 60 * easeOut(since / 0.2), shape: 2, colour: since < 0.12 ? COLOURS.flash : FESTIVE[0], alpha: 1 - gone, what: "prank" });
    items.points.push({ at: [at[0], at[1], 2], size: 24 + 110 * easeOut(gone), shape: 3, colour: FESTIVE[0], alpha: 0.8 * (1 - gone), what: "prank" });
  }
  // A gold shimmer hanging over it, twinkling.
  items.discs.push({ centre: at, km: wide * (0.4 + 0.6 * easeOut(since / 0.5)), colour: FESTIVE[0], alpha: 0.2 * left * (0.75 + 0.25 * Math.sin(since * 9)) });
  // Confetti: flung out fast, slowing, fluttering down (drifting and swaying), each piece twinkling as it turns.
  for (let piece = 0; piece < PRANK.pieces; piece += 1) {
    const bearing = key(piece, "bearing") * 360;
    const far = wide * (0.25 + 0.85 * Math.sqrt(key(piece, "far")));
    const out = far * easeOut(clamp(since / 0.7, 0, 1));
    const flutter = Math.sin(since * (3 + 3 * key(piece, "sway")) + piece) * wide * 0.05;
    const settle = wide * 0.25 * clamp(since / PRANK.lasts, 0, 1) * (0.5 + key(piece, "fall"));
    const where = placeFrom(placeFrom(placeFrom(at, bearing, out), 90, flutter), 180, settle);
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(since * (5 + 7 * key(piece, "turn")) + piece * 1.7));
    items.points.push({ at: [where[0], where[1], 2], size: 6 + 5 * key(piece, "size"), shape: 2, colour: FESTIVE[Math.floor(key(piece, "colour") * FESTIVE.length) % FESTIVE.length], alpha: twinkle * left, what: "confetti" });
  }
  // Streamers: curling ribbons thrown out of it.
  for (let streamer = 0; streamer < PRANK.streamers; streamer += 1) {
    const bearing = key(streamer, "streamer") * 360;
    const reach = wide * (0.5 + 0.5 * key(streamer, "streamerReach")) * easeOut(clamp(since / 0.9, 0, 1));
    const curl = (key(streamer, "curl") < 0.5 ? -1 : 1) * (60 + 60 * key(streamer, "curlBy"));
    const points = [];
    for (let step = 0; step <= 14; step += 1) {
      const share = step / 14;
      const there = placeFrom(at, bearing + curl * share * share + 15 * Math.sin(since * 4 + share * 9 + streamer), reach * share);
      points.push([there[0], there[1], 2]);
    }
    items.ribbons.push({ points, width: 3.2, colour: FESTIVE[streamer % FESTIVE.length], from: 0.3 * left, to: 0.95 * left, what: "streamer" });
  }
};
// What is seen of a rocket launch (planLaunch) `seconds` after it began.
const launchItemsAt = (items, plan, seconds, scale) => {
  const high = clamp(LAUNCH.highPx * scale, LAUNCH.highKm, LAUNCH.highMost);
  const smokeWide = Math.max(LAUNCH.smokeKm, LAUNCH.smokePx * scale);
  const pad = plan.to;
  for (const entry of plan.units) {
    const since = seconds - entry.start;
    if (since < 0) continue;
    const key = (what) => chance(plan.id, entry.index, what);
    // The smoke at the pad: billowing out as it lights and lifts, then drifting and thinning.
    const smokeLeft = 1 - clamp((since - LAUNCH.smokes * 0.45) / (LAUNCH.smokes * 0.55), 0, 1);
    if (smokeLeft > 0) {
      const grown = easeOut(clamp(since / (LAUNCH.lights + 2.2), 0, 1));
      for (let puff = 0; puff < 7; puff += 1) {
        const bearing = puff * 51 + key("puffs") * 360;
        const drift = since * 0.08 * smokeWide;
        const centre = placeFrom(pad, bearing, smokeWide * (0.25 + 0.55 * grown) + drift * (puff % 2));
        items.discs.push({ centre, km: smokeWide * (0.35 + 0.5 * grown), colour: puff % 3 === 0 ? COLOURS.smokeHeart : COLOURS.smoke, alpha: 0.3 * smokeLeft });
      }
    }
    // Lighting: a white flash at the pad, the ground lit orange under it.
    if (since < LAUNCH.lights + 0.4) {
      const lit = clamp(since / LAUNCH.lights, 0, 1);
      items.points.push({ at: [pad[0], pad[1], 1], size: 16 + 34 * lit, shape: 2, colour: COLOURS.flash, alpha: 0.9 * (1 - clamp((since - LAUNCH.lights) / 0.4, 0, 1)), what: "launch" });
      items.discs.push({ centre: pad, km: smokeWide * 0.6, colour: COLOURS.fire, alpha: 0.35 * lit });
    }
    const climbing = since - LAUNCH.lights;
    if (climbing < 0) continue;
    // Its climb: slow, then faster, leaning over to the east as it goes.
    const at = (moment) => {
      const share = clamp(moment / LAUNCH.climbs, 0, 1);
      const up = high * share * share;
      const ground = placeFrom(pad, entry.bearing, high * LAUNCH.east * share * share * share);
      return upOver(ground, up, plan.flat, FIREWORKS.lean);
    };
    const gone = clamp((climbing - LAUNCH.climbs * 0.85) / (LAUNCH.climbs * 0.15), 0, 1);
    // The trail of exhaust: white near the rocket, thinning to grey, fading once it is high.
    const trailFade = 1 - clamp((climbing - LAUNCH.climbs) / 1.6, 0, 1);
    if (trailFade > 0) {
      const head = Math.min(climbing, LAUNCH.climbs);
      const trail = [];
      for (let step = 16; step >= 0; step -= 1) trail.push(at(Math.max(0, head - step * 0.22)));
      items.ribbons.push({ points: trail, width: 7, colour: COLOURS.smoke, from: 0, to: 0.45 * trailFade, what: "exhaust" });
      items.ribbons.push({ points: trail.slice(-7), width: 3, colour: COLOURS.contrail, from: 0.2 * trailFade, to: 0.9 * trailFade, what: "exhaust" });
    }
    // The top of the climb: a rocket reaches orbit, a white flash and a ring
    // widening from it (and the space layer is told, SpaceLayer.jsx, so what
    // it put up pulses as it arrives); a shot at a satellite bursts, a flash
    // and its pieces flung out and falling away grey.
    const atTop = climbing - LAUNCH.climbs;
    if (atTop >= 0 && atTop < LAUNCH.topLasts) {
      const share = atTop / LAUNCH.topLasts;
      const top = at(LAUNCH.climbs);
      items.points.push({ at: top, size: (plan.asat ? 34 : 20) + 50 * easeOut(share), shape: 2, colour: plan.asat ? COLOURS.fire : COLOURS.flash, alpha: 1 - share, what: plan.asat ? "intercept" : "orbit" });
      items.points.push({ at: top, size: 18 + 90 * easeOut(share), shape: 3, colour: plan.asat ? COLOURS.flash : COLOURS.interceptor, alpha: 0.85 * (1 - share), what: plan.asat ? "intercept" : "orbit" });
      if (plan.asat) {
        for (let piece = 0; piece < LAUNCH.debris; piece += 1) {
          const out = high * 0.12 * easeOut(share) * (0.4 + 0.6 * key(`piece${piece}`));
          const ground = placeFrom(top, piece * (360 / LAUNCH.debris) + key("spray") * 40, out);
          const fallen = plan.flat ? top[2] : Math.max(0, top[2] - high * 0.08 * share * share);
          items.points.push({ at: [ground[0], ground[1], fallen], size: 3, shape: 2, colour: COLOURS.smoke, alpha: 1 - share * 0.8, what: "debris" });
        }
      }
      if (!items.reached) items.reached = [];
      items.reached.push({ key: `${plan.id}:${entry.index}`, from: pad, top: [top[0], top[1]], asat: Boolean(plan.asat) });
    }
    if (climbing > LAUNCH.climbs) continue;
    const there = at(climbing);
    const flicker = 0.8 + 0.2 * Math.sin(climbing * 37 + entry.index);
    // Its flame and the rocket itself: a glow, a bright core, fading to a point as it goes.
    items.points.push({ at: there, size: 26 * flicker * (1 - 0.5 * gone), shape: 0, colour: COLOURS.fire, alpha: 0.7 * (1 - gone), what: "flame" });
    items.points.push({ at: there, size: 9, shape: 2, colour: COLOURS.head, alpha: 1 - gone * 0.6, what: "rocket" });
    // Its first stage falling away: a small flash, high up.
    const staged = climbing - LAUNCH.climbs * LAUNCH.staging;
    if (staged > 0 && staged < 0.5) items.points.push({ at: there, size: 18 + 30 * staged, shape: 2, colour: COLOURS.flash, alpha: 1 - staged / 0.5, what: "staging" });
  }
  return items;
};

// What is seen of a firework display (planFireworks) `seconds` after it began.
const fireworksItemsAt = (items, plan, seconds, scale) => {
  const high = Math.max(FIREWORKS.highKm, FIREWORKS.highPx * scale);
  const wideOf = Math.max(FIREWORKS.wideKm, FIREWORKS.widePx * scale);
  const spread = wideOf * 1.4;
  for (const shell of plan.shells) {
    const since = seconds - shell.start;
    if (since < 0) continue;
    const ground = placeFrom(plan.to, shell.bearing, spread * shell.away);
    const top = high * shell.high;
    const burstAt = upOver(ground, top, plan.flat, FIREWORKS.lean);
    // Going up: a spark with a trail, slowing as it climbs.
    if (since < FIREWORKS.rises) {
      const climbed = easeOut(since / FIREWORKS.rises);
      const trail = [];
      for (let step = 6; step >= 0; step -= 1) {
        const back = easeOut(Math.max(0, since - step * 0.05) / FIREWORKS.rises);
        trail.push(upOver(ground, top * back, plan.flat, FIREWORKS.lean));
      }
      items.ribbons.push({ points: trail, width: 2, colour: FESTIVE[0], from: 0, to: 0.85, what: "shell" });
      items.points.push({ at: upOver(ground, top * climbed, plan.flat, FIREWORKS.lean), size: 6, shape: 2, colour: COLOURS.flash, alpha: 1, what: "shell" });
      continue;
    }
    const burnt = since - FIREWORKS.rises;
    const burns = FIREWORKS.burns * (shell.kind === "willow" ? 1.5 : 1);
    if (burnt > burns + (shell.crackles ? 0.6 : 0)) continue;
    const wide = wideOf * shell.wide;
    // The burst: a flash, the ground under it lit in its colour.
    if (burnt < 0.35) items.points.push({ at: burstAt, size: 18 + 40 * easeOut(burnt / 0.12), shape: 2, colour: COLOURS.flash, alpha: 1 - burnt / 0.35, what: "burst" });
    // A glow of its colour round the burst while it burns, so it shines on any ground.
    const glowing = 1 - clamp(burnt / (burns * 0.8), 0, 1);
    if (glowing > 0) items.points.push({ at: burstAt, size: (wide / Math.max(scale, 0.05)) * 2.2, shape: 0, colour: shell.colour, alpha: 0.4 * glowing, what: "burst" });
    if (burnt < 1.2) items.discs.push({ centre: ground, km: wide * 1.6, colour: shell.colour, alpha: 0.18 * (1 - burnt / 1.2) });
    // Its stars: flung out, slowing, falling, fading; a willow's droop long and gold, trailing.
    const fade = 1 - clamp((burnt - burns * 0.55) / (burns * 0.45), 0, 1);
    for (let star = 0; star < FIREWORKS.stars; star += 1) {
      const bearing = shell.turned + (star * 360) / FIREWORKS.stars + (shell.kind === "ring" ? 0 : 8 * Math.sin(star * 7.3));
      const reach = wide * (shell.kind === "ring" ? 1 : 0.7 + 0.3 * Math.abs(Math.sin(star * 3.7 + shell.index)));
      const at = (moment) => {
        const out = reach * easeOut(clamp(moment / 0.55, 0, 1));
        const sag = (shell.kind === "willow" ? 0.75 : 0.35) * top * clamp(moment / burns, 0, 1) ** 2;
        const there = placeFrom(ground, bearing, out);
        return upOver(there, top - sag, plan.flat, FIREWORKS.lean);
      };
      const colour = star % 3 === 0 ? shell.second : shell.colour;
      if (fade > 0) {
        const trail = [];
        const back = shell.kind === "willow" ? 0.09 : 0.04;
        for (let step = 5; step >= 0; step -= 1) trail.push(at(Math.max(0, burnt - step * back)));
        items.ribbons.push({ points: trail, width: shell.kind === "willow" ? 2.6 : 2.2, colour, from: 0, to: 0.85 * fade, what: "star" });
        items.points.push({ at: at(burnt), size: 12, shape: 0, colour, alpha: 0.6 * fade, what: "star" });
        items.points.push({ at: at(burnt), size: 7, shape: 2, colour, alpha: fade, what: "star" });
      }
      // A crackling one dies in glitter: white sparks winking where its stars were.
      if (shell.crackles && burnt > burns * 0.7 && star % 2 === 0) {
        const wink = Math.sin(burnt * 40 + star * 2.3) > 0.2 ? 1 : 0;
        const left = 1 - clamp((burnt - burns * 0.7) / (burns * 0.3 + 0.6), 0, 1);
        if (wink && left > 0) items.points.push({ at: at(burnt), size: 4, shape: 2, colour: COLOURS.flash, alpha: left, what: "crackle" });
      }
    }
  }
  return items;
};

// What is seen of a laser strike (planLaser) `seconds` after it began.
const laserItemsAt = (items, plan, seconds, scale) => {
  const cutLength = Math.max(LASER.cutKm, LASER.cutPx * scale);
  for (const entry of plan.units) {
    const since = seconds - entry.start;
    if (since < 0) continue;
    laserBeam(items, plan, entry, seconds, since, { source: plan.from, cutLength });
  }
  return items;
};
// One laser beam, `since` it began to lock on: fired from `source` at the
// plan's target, cutting across it at the entry's angle (moved `aside` km
// across it, so that two beams cut side by side). `charge` says whether light
// gathers and blazes at the source (not where a source of its own shines).
const laserBeam = (items, plan, entry, seconds, since, { source, cutLength, charge = true, aside = 0 }) => {
  const line = (a, b, width, colour, alpha, what) => items.ribbons.push({ points: straight(a, b), width, colour, from: alpha, to: alpha, what });
  // (A beam is drawn as a line of points between its two ends, so that it lies on the ground on a globe too.)
  const straight = (a, b) => {
    const points = [];
    for (let step = 0; step <= 24; step += 1) {
      const t = step / 24;
      points.push([a[0] + (unwrap(b[0], a[0]) - a[0]) * t, a[1] + (b[1] - a[1]) * t, 3]);
    }
    return points;
  };
  const stopped = entry.down !== null;
  const middle = aside ? placeFrom(plan.to, entry.cut + 90, aside) : plan.to;
  const cutFrom = placeFrom(middle, entry.cut, cutLength / 2);
  const cutTo = placeFrom(middle, entry.cut + 180, cutLength / 2);
  const burning = since - LASER.locks - LASER.charges;
  // Where the beam strikes now: drawn across the cut as it burns; one stopped, short of the target.
  const along = clamp(burning / LASER.burns, 0, 1);
  const spot = stopped ? entry.way(entry.down) : [cutFrom[0] + (unwrap(cutTo[0], cutFrom[0]) - cutFrom[0]) * along, cutFrom[1] + (cutTo[1] - cutFrom[1]) * along];
  if (burning < 0) {
    // Locking on: a faint aiming line that flickers, and a dot that settles on the target and tightens.
    const flicker = Math.sin(since * 47) > -0.3 ? 1 : 0.35;
    const on = Math.min(1, since / 0.25);
    line(source, cutFrom, 1, COLOURS.laser, 0.35 * on * flicker, "aim");
    const tight = since < LASER.locks ? 1 : 1 - (since - LASER.locks) / LASER.charges;
    items.points.push({ at: [cutFrom[0], cutFrom[1], 3], size: 6 + 10 * tight, shape: 0, colour: COLOURS.laser, alpha: 0.9 * on, what: "aim" });
    items.points.push({ at: [cutFrom[0], cutFrom[1], 3], size: 3, shape: 2, colour: COLOURS.laserCore, alpha: on, what: "aim" });
    // Charging: red light gathering at the launch site.
    if (charge && since > LASER.locks) {
      const gathered = (since - LASER.locks) / LASER.charges;
      items.points.push({ at: [source[0], source[1], 3], size: 10 + 26 * gathered, shape: 0, colour: COLOURS.laser, alpha: 0.4 + 0.6 * gathered, what: "charge" });
      items.points.push({ at: [source[0], source[1], 3], size: 4 + 6 * gathered, shape: 2, colour: COLOURS.laserCore, alpha: gathered, what: "charge" });
    }
    return;
  }
  if (burning < LASER.burns) {
    // Firing: haze, beam and core, trembling a little; the launch site ablaze with it.
    const tremble = 0.85 + 0.15 * Math.sin(seconds * 61 + entry.index);
    const on = Math.min(1, burning / 0.08) * (burning > LASER.burns - 0.12 ? (LASER.burns - burning) / 0.12 : 1);
    line(source, spot, 16 * tremble, COLOURS.laserHaze, 0.22 * on, "laser");
    line(source, spot, 5 * tremble, COLOURS.laser, 0.9 * on, "laser");
    line(source, spot, 1.6, COLOURS.laserCore, on, "laser");
    if (charge) {
      items.points.push({ at: [source[0], source[1], 3], size: 26 * tremble, shape: 0, colour: COLOURS.laser, alpha: 0.8 * on, what: "laser" });
      items.points.push({ at: [source[0], source[1], 3], size: 9, shape: 2, colour: COLOURS.laserCore, alpha: on, what: "laser" });
    }
    if (stopped) {
      // Stopped: it blooms and scatters there, in a wash of red.
      items.points.push({ at: [spot[0], spot[1], 3], size: 40 + 14 * Math.sin(seconds * 23), shape: 0, colour: COLOURS.laser, alpha: 0.7 * on, what: "scatter" });
      items.points.push({ at: [spot[0], spot[1], 3], size: 60, shape: 3, colour: COLOURS.laserHaze, alpha: 0.4 * on * tremble, what: "scatter" });
      return;
    }
    // The hot spot: blinding, with sparks and vapour thrown off it.
    items.points.push({ at: [spot[0], spot[1], 3], size: 64 * tremble, shape: 0, colour: COLOURS.laser, alpha: 0.45 * on, what: "hotspot" });
    items.points.push({ at: [spot[0], spot[1], 3], size: 36 * tremble, shape: 0, colour: COLOURS.molten, alpha: on, what: "hotspot" });
    items.points.push({ at: [spot[0], spot[1], 3], size: 12, shape: 2, colour: COLOURS.laserCore, alpha: on, what: "hotspot" });
    for (let spark = 0; spark < 8; spark += 1) {
      const life = (burning * 3 + spark / 8) % 1;
      const away = placeFrom(spot, chance(plan.id, entry.index * 100 + spark, "spark") * 360 + burning * 40, cutLength * 0.18 * life);
      items.points.push({ at: [away[0], away[1], 3], size: 4, shape: 2, colour: life < 0.4 ? COLOURS.laserCore : COLOURS.molten, alpha: (1 - life) * on, what: "spark" });
    }
  }
  if (stopped) return;
  // The cut: as far as it has burned, bright behind the spot and cooling from orange through red to char.
  const cooled = Math.max(0, burning - LASER.burns);
  if (cooled > LASER.cools) return;
  const reach = [cutFrom[0] + (unwrap(cutTo[0], cutFrom[0]) - cutFrom[0]) * along, cutFrom[1] + (cutTo[1] - cutFrom[1]) * along];
  const heat = 1 - clamp(cooled / (LASER.cools * 0.6), 0, 1);
  const fading = 1 - clamp((cooled - LASER.cools * 0.6) / (LASER.cools * 0.4), 0, 1);
  line(cutFrom, reach, 6, COLOURS.char, 0.75 * fading, "cut");
  if (heat > 0) {
    line(cutFrom, reach, 7, COLOURS.laser, 0.35 * heat, "cut");
    line(cutFrom, reach, 2.4, heat > 0.5 ? COLOURS.molten : COLOURS.laser, heat, "cut");
  }

};

// What is seen of a titan strike (planTitan) `seconds` after it began.
const titanItemsAt = (items, plan, seconds, scale) => {
  const px = scale || 0.5;
  const cutLength = Math.max(LASER.cutKm, LASER.cutPx * scale);
  const feet = plan.from;
  if (seconds < plan.leaves) {
    const loomed = easeOut(clamp(seconds / TITAN.looms, 0, 1));
    const fading = seconds < plan.leaves - TITAN.fades ? 1 : (plan.leaves - seconds) / TITAN.fades;
    const shown = Math.min(1, seconds / 0.5) * fading;
    const size = TITAN.px * (0.72 + 0.28 * loomed);
    const half = (size / 2) * px;
    // Standing on its feet: its middle is above them (north of them, as it is seen from the south).
    const centre = placeFrom(feet, 0, half * 0.96);
    const north = placeFrom(centre, 0, px);
    // Its shadow, and the shudder of dust it looms up out of.
    items.points.push({ at: [feet[0], feet[1], 1], size: size * 0.75, shape: 0, colour: COLOURS.shadow, alpha: 0.4 * shown, what: "titanShadow" });
    if (seconds < TITAN.looms + 0.6) {
      const shudder = clamp(seconds / (TITAN.looms + 0.6), 0, 1);
      items.points.push({ at: [feet[0], feet[1], 1], size: size * (0.4 + 1.4 * shudder), shape: 3, colour: COLOURS.dust, alpha: 0.7 * (1 - shudder), what: "shudder" });
      for (let puff = 0; puff < 10; puff += 1) {
        const at = placeFrom(feet, puff * 36 + 10 * Math.sin(puff * 3), half * (0.35 + 0.9 * shudder));
        items.points.push({ at: [at[0], at[1], 1], size: 12 + 18 * shudder, shape: 0, colour: COLOURS.dust, alpha: 0.5 * (1 - shudder), what: "shudder" });
      }
    }
    items.points.push({ at: [centre[0], centre[1], 3], toward: [north[0], north[1], 3], size, shape: TITAN.shape, colour: COLOURS.titan, alpha: shown, what: "titan" });
    // Its eyes and core: dim as it looms, powering up, flaring while its beams burn, dimming after.
    const powered = clamp((seconds - TITAN.looms) / TITAN.powers, 0, 1);
    const firing = plan.units.some((entry) => {
      const burning = seconds - entry.start - LASER.locks - LASER.charges;
      return burning >= 0 && burning < LASER.burns;
    });
    const dimmed = seconds > plan.dims ? Math.max(0.15, 1 - (seconds - plan.dims) / 0.8) : 1;
    const glow = (0.25 + 0.75 * powered) * dimmed * (firing ? 1.3 + 0.15 * Math.sin(seconds * 40) : 1) * shown;
    for (const eye of [-1, 1]) {
      const at = placeFrom(placeFrom(centre, 0, half * 0.553), 90 * eye, half * 0.055);
      items.points.push({ at: [at[0], at[1], 4], size: (8 + 14 * glow) * (TITAN.px / 110), shape: 0, colour: COLOURS.laser, alpha: Math.min(1, glow), what: "eye" });
      items.points.push({ at: [at[0], at[1], 4], size: (2 + 2.5 * glow) * Math.max(0.8, TITAN.px / 110), shape: 2, colour: COLOURS.laserCore, alpha: Math.min(1, glow), what: "eye" });
    }
    const core = placeFrom(centre, 0, half * 0.2);
    items.points.push({ at: [core[0], core[1], 4], size: (12 + 18 * glow) * (TITAN.px / 110), shape: 0, colour: COLOURS.laser, alpha: 0.8 * Math.min(1, glow), what: "core" });
  }
  // Its beams: from its eyes, twin cuts side by side.
  const half = (TITAN.px / 2) * px;
  const centre = placeFrom(feet, 0, half * 0.96);
  for (const entry of plan.units) {
    const since = seconds - entry.start;
    if (since < 0) continue;
    const eye = placeFrom(placeFrom(centre, 0, half * 0.553), 90 * entry.eye, half * 0.055);
    laserBeam(items, plan, entry, seconds, since, { source: eye, cutLength, charge: false, aside: entry.eye * cutLength * 0.1 });
  }
  return items;
};

// A shield dome (planDome), `seconds` after it began to rise.
const domeItemsAt = (items, plan, seconds) => {
  const { centre, km } = plan.dome;
  const risen = easeOut(seconds / DOME.rises);
  const sinking = seconds - DOME.rises - plan.stands;
  // (As it goes it flickers, then sinks.)
  const left = sinking < 0 ? 1 : 1 - clamp(sinking / DOME.sinks, 0, 1);
  if (left <= 0) return items;
  const flicker = sinking < 0 ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(sinking * 31));
  const shown = Math.min(1, seconds / 0.4) * left * flicker;
  const wide = km * (0.25 + 0.75 * risen) * (sinking < 0 ? 1 : 0.85 + 0.15 * left);
  const tall = wide * DOME.tall * risen;
  const flat = plan.flat;
  // A point on the dome: `round` degrees round it from north, `up` from its rim (0) to its top (90).
  // (On a flat map, which has no up, it is drawn as if seen a little from the south: its height leans north.)
  const on = (round, up) => {
    const rise = tall * Math.sin((up * Math.PI) / 180);
    const there = placeFrom(centre, round, wide * Math.cos((up * Math.PI) / 180));
    if (!flat) return [there[0], there[1], 2 + rise];
    const leant = placeFrom(there, 0, rise * DOME.lean);
    return [leant[0], leant[1], 2];
  };
  // Its body: a faint tint over the place, thicker toward the rim, as a dome of glass is.
  items.discs.push({ centre, km: wide, colour: COLOURS.shield, alpha: 0.16 * shown });
  items.discs.push({ centre, km: wide * 0.55, colour: COLOURS.shieldRim, alpha: 0.05 * shown });
  // Its rim, bright, and the ground lit round it.
  glowRing(items, centre, wide, 3, 0.9 * shown, { colour: COLOURS.shieldRim, glow: COLOURS.shield, what: "dome" });
  // Its rings of latitude, a shimmer running up them.
  for (let ring = 1; ring <= DOME.rings; ring += 1) {
    const up = (ring * 90) / (DOME.rings + 1);
    const points = [];
    for (let step = 0; step <= 48; step += 1) points.push(on((step * 360) / 48, up));
    const shimmer = 0.5 + 0.5 * Math.sin(seconds * 2.4 - ring * 0.9);
    items.ribbons.push({ points, width: 1.6, colour: COLOURS.shieldRim, from: (0.25 + 0.35 * shimmer) * shown, to: (0.25 + 0.35 * shimmer) * shown, what: "dome" });
  }
  // Its ribs, rim to top; one bright sweep running round it.
  const sweep = (seconds * 50) % 360;
  for (let rib = 0; rib < DOME.ribs; rib += 1) {
    const round = (rib * 360) / DOME.ribs;
    const points = [];
    for (let step = 0; step <= 12; step += 1) points.push(on(round, (step * 90) / 12));
    const near = Math.abs(((round - sweep + 540) % 360) - 180);
    const lit = 0.3 + 0.6 * Math.max(0, 1 - near / 40);
    items.ribbons.push({ points, width: 1.4 + 1.2 * Math.max(0, 1 - near / 40), colour: COLOURS.shieldRim, from: lit * 0.6 * shown, to: lit * 0.25 * shown, what: "dome" });
  }
  // Its outline seen from the south: the arc over its top, from rim to rim.
  if (flat) {
    const points = [];
    for (let step = 0; step <= 36; step += 1) {
      const across = -90 + (step * 180) / 36;
      // (The highest point of the dome on each line north–south through it.)
      const r = Math.sin((Math.abs(across) * Math.PI) / 180);
      const height = tall * Math.sqrt(Math.max(0, 1 - r * r));
      const side = placeFrom(centre, across < 0 ? 270 : 90, wide * r);
      const top = placeFrom(side, 0, height * DOME.lean);
      points.push([top[0], top[1], 2]);
    }
    items.ribbons.push({ points, width: 2.4, colour: COLOURS.shieldRim, from: 0.8 * shown, to: 0.8 * shown, what: "dome" });
  }
  // A highlight high on its north-west side, where the light catches it.
  items.points.push({ at: on(315, 55), size: 18, shape: 0, colour: COLOURS.shieldRim, alpha: 0.35 * shown, what: "dome" });
  // As it rises: a ring of light lifting off the ground with it.
  if (seconds < DOME.rises + 0.4) items.points.push({ at: [centre[0], centre[1], 2], size: 30 + 90 * risen, shape: 3, colour: COLOURS.shieldRim, alpha: 0.8 * (1 - clamp(seconds / (DOME.rises + 0.4), 0, 1)), what: "dome" });
  return items;
};
// What breaks on a shield dome, at `at`, `since` it met it: a flash there, ripples running out from it over the dome
// (only within it), and the dome flaring. `scale` is how large, for a small thing.
const domeHit = (items, dome, at, since, scale = 1) => {
  if (since < 0 || since > DOME.hitFor + 0.3 * DOME.ripples) return;
  const ground = [at[0], at[1]];
  const height = at[2] ?? 2;
  if (since < 0.5) {
    const left = 1 - since / 0.5;
    items.points.push({ at: [ground[0], ground[1], height], size: (16 + 34 * easeOut(since / 0.15)) * scale, shape: 2, colour: since < 0.12 ? COLOURS.flash : COLOURS.shieldRim, alpha: left, what: "domeHit" });
    items.discs.push({ centre: dome.centre, km: dome.km, colour: COLOURS.shieldRim, alpha: 0.28 * left * scale });
  }
  for (let ripple = 0; ripple < DOME.ripples; ripple += 1) {
    const begun = since - ripple * 0.18;
    if (begun < 0 || begun > DOME.hitFor) continue;
    const gone = begun / DOME.hitFor;
    const reach = dome.km * (0.15 + 1.1 * easeOut(gone)) * (0.6 + 0.4 * scale);
    // (Only the part of each ring that lies on the dome.)
    let run = [];
    const flush = () => {
      if (run.length > 1) items.ribbons.push({ points: run, width: 2.4 * scale + 0.6, colour: COLOURS.shieldRim, from: 0.9 * (1 - gone), to: 0.9 * (1 - gone), what: "domeHit" });
      run = [];
    };
    for (let step = 0; step <= 64; step += 1) {
      const there = placeFrom(ground, (step * 360) / 64, reach);
      if (rangeKm(there, dome.centre) <= dome.km) run.push([there[0], there[1], 3]);
      else flush();
    }
    flush();
  }
};

// What is seen of a drone swarm (planSwarm) `seconds` after it set off.
const swarmItemsAt = (items, plan, seconds, scale) => {
  const ring = Math.max(SWARM.ringKm, SWARM.ringPx * scale);
  const high = plan.flat ? 0 : SWARM.highKm;
  const near = (place, to) => [unwrap(place[0], to[0]), place[1]];
  const mix = (a, b, share) => {
    const there = near(b, a);
    return [a[0] + (there[0] - a[0]) * share, a[1] + (there[1] - a[1]) * share];
  };
  // Where a drone is, `since` after it set off: weaving along its way, gathering onto its ring as it comes in,
  // circling, then diving. Returns [lng, lat, height], or null once it has hit.
  const direct = plan.form !== "swarm";
  // Where one of a single strike or a wave hits: near the target, spread along its line.
  const lane = Math.max(DRONE_WAVE.laneKm, DRONE_WAVE.lanePx * scale);
  const hitOf = (entry) => placeFrom(plan.to, chance(plan.id, entry.index, "hitBearing") * 360, plan.form === "single" ? 0 : lane * Math.sqrt(chance(plan.id, entry.index, "hitAway")));
  const hitAt = (entry) => entry.flight + (direct ? 0 : entry.circle + SWARM.dives);
  const where = (entry, since) => {
    const share = since / entry.flight;
    if (direct) {
      if (share > 1) return null;
      // Droning in on its own lane, weaving a little, then over its target it tips over and dives.
      const along = entry.way(share);
      const ahead = entry.way(Math.min(1.02, share + 0.02));
      const side = bearingOf(along, ahead) + 90;
      const open = Math.sin(share * Math.PI) ** 0.6;
      const offset = plan.form === "single" ? 0 : (entry.index - (plan.units.length - 1) / 2) * lane;
      const weaving = placeFrom(along, side, open * (offset + 0.4 * SWARM.weaveKm * Math.sin(since * entry.weave[0] * 1.6 + entry.weave[1])));
      const at = mix(weaving, hitOf(entry), easeOut(clamp((share - 0.8) / 0.2, 0, 1)));
      const diving = clamp((share - (1 - DRONE_WAVE.dive)) / DRONE_WAVE.dive, 0, 1);
      return [at[0], at[1], high * (1 - diving * diving)];
    }
    if (share <= 1) {
      const along = entry.way(share);
      const ahead = entry.way(Math.min(1.02, share + 0.02));
      const side = bearingOf(along, ahead) + 90;
      const open = Math.sin(share * Math.PI) ** 0.6;
      const spread = Math.max(SWARM.spreadKm, SWARM.spreadPx * scale) * (chance(plan.id, entry.index, "lane") - 0.5) * 2;
      const weave = open * (spread + SWARM.weaveKm * Math.sin(since * entry.weave[0] * 2.4 + entry.weave[1]));
      const weaving = placeFrom(along, side, weave);
      const gathering = easeOut(clamp((share - 0.72) / 0.28, 0, 1));
      const onRing = placeFrom(plan.to, entry.ring, ring * (0.85 + 0.3 * entry.weave[1] / (Math.PI * 2)));
      const at = mix(weaving, onRing, gathering * gathering);
      return [at[0], at[1], high];
    }
    const circled = since - entry.flight;
    const radius = ring * (0.85 + 0.3 * entry.weave[1] / (Math.PI * 2));
    const turned = (moment) => entry.ring + entry.turning * SWARM.turns * Math.min(moment, entry.circle);
    if (circled <= entry.circle) {
      const at = placeFrom(plan.to, turned(circled), radius * (1 + 0.06 * Math.sin(circled * 3 + entry.weave[1])));
      return [at[0], at[1], high];
    }
    const diving = (circled - entry.circle) / SWARM.dives;
    if (diving > 1) return null;
    const from = placeFrom(plan.to, turned(entry.circle), radius);
    const hit = placeFrom(plan.to, chance(plan.id, entry.index, "hitBearing") * 360, ring * 0.55 * Math.sqrt(chance(plan.id, entry.index, "hitAway")));
    const fall = diving * diving;
    const at = mix(from, hit, easeOut(diving));
    return [at[0], at[1], high * (1 - fall)];
  };
  // Is it diving, `since` after it set off?
  const divingAt = (entry, since) => (direct ? since > entry.flight * (1 - DRONE_WAVE.dive) : since > entry.flight + entry.circle);
  // The target mark: a red ring that turns over the target while any are circling it, in six arcs.
  const arriving = plan.units.filter((entry) => entry.down === null);
  if (arriving.length > 0) {
    const first = Math.min(...arriving.map((entry) => entry.start + entry.flight * (direct ? 0.55 : 0.85)));
    const last = Math.max(...arriving.map((entry) => entry.start + hitAt(entry)));
    if (seconds > first && seconds < last + 0.5) {
      const shown = Math.min(1, (seconds - first) / 0.5) * (seconds > last ? 1 - (seconds - last) / 0.5 : 1);
      const beat = 0.75 + 0.25 * Math.sin(seconds * 6);
      const spin = seconds * (direct ? 90 : 40);
      const mark = direct ? Math.max(lane * (plan.form === "single" ? 2.2 : 1.8), 6 * scale) : ring * 1.4;
      for (let arc = 0; arc < 6; arc += 1) {
        const points = [];
        for (let step = 0; step <= 8; step += 1) {
          const at = placeFrom(plan.to, spin + arc * 60 + step * 4, mark);
          points.push([at[0], at[1], 1]);
        }
        items.ribbons.push({ points, width: 3, colour: COLOURS.lockOn, from: 0.75 * shown * beat, to: 0.75 * shown * beat, what: "lock" });
      }
      items.points.push({ at: [plan.to[0], plan.to[1], 1], size: 10 + 3 * beat, shape: 3, colour: COLOURS.lockOn, alpha: 0.7 * shown, what: "lock" });
    }
  }
  for (const entry of plan.units) {
    const since = seconds - entry.start;
    if (since < 0) continue;
    const shotAt = entry.down === null ? Infinity : entry.down * entry.flight;
    if (since > shotAt) {
      // Shot down: tracer from the ground meets it, and it pops in the air; or it breaks on a shield dome.
      const at = where(entry, shotAt);
      const after = since - shotAt;
      if (entry.dome) {
        domeHit(items, entry.dome, at, after, 0.6);
        continue;
      }
      const gun = placeFrom(plan.to, chance(plan.id, entry.index, "gun") * 360, ring * 0.3);
      if (after < SWARM.tracer) {
        const reach = 1 - after / SWARM.tracer;
        items.ribbons.push({ points: [[gun[0], gun[1], 0], [unwrap(at[0], gun[0]), at[1], at[2]]], width: 2, colour: COLOURS.tracer, from: 0.2 * reach, to: 0.95 * reach, what: "tracer" });
      }
      if (after < 0.7) {
        const left = 1 - after / 0.7;
        items.points.push({ at, size: 8 + 22 * easeOut(after / 0.2), shape: 2, colour: after < 0.12 ? COLOURS.flash : COLOURS.fire, alpha: left, what: "popped" });
        items.points.push({ at, size: 10 + 26 * easeOut(after / 0.7), shape: 3, colour: COLOURS.fire, alpha: 0.6 * left, what: "popped" });
      }
      continue;
    }
    const at = where(entry, since);
    if (!at) {
      // It has hit: a blast where it dived (larger for one alone).
      const hit = where(entry, hitAt(entry) - 1e-6);
      burst(items, [hit[0], hit[1]], since - hitAt(entry), scale, plan.form === "single" ? 1.4 : plan.form === "wave" ? 1 : 0.75);
      continue;
    }
    const diving = divingAt(entry, since);
    // A short trail behind it, hot as it dives.
    const trail = [];
    for (let step = 6; step >= 0; step -= 1) {
      const back = where(entry, Math.max(0, since - step * (diving ? 0.03 : 0.05)));
      if (back) trail.push([unwrap(back[0], at[0]), back[1], back[2]]);
    }
    if (trail.length > 1) items.ribbons.push({ points: trail, width: diving ? 3 : 1.6, colour: diving ? COLOURS.fire : COLOURS.droneTrail, from: 0, to: diving ? 0.9 : 0.45, what: "drone" });
    // (Which way it is going: from where it will be a moment on, or, at the very end of its dive, on from where it was.)
    const next = where(entry, since + 0.04);
    const before = where(entry, Math.max(0, since - 0.04));
    const toward = next ?? (before ? [2 * at[0] - unwrap(before[0], at[0]), 2 * at[1] - before[1], at[2]] : at);
    const size = DRONE_PX[plan.form];
    // (A drone's red light blinks at its tail, behind it.)
    const tail = (() => {
      const back = placeFrom(at, bearingOf(toward, at), size * 0.35 * (scale || 0.5));
      return [back[0], back[1], at[2]];
    })();
    const shape = plan.form === "swarm" ? DRONE_SHAPE.quad : DRONE_SHAPE.delta;
    const heading = [unwrap(toward[0], at[0]), toward[1], toward[2]];
    // Its shadow on the ground, a little off it (nearer as it dives), so it is seen to be in the air.
    const off = DRONE_SHADOW_PX * (scale || 0.5) * (high > 0 ? at[2] / high : diving ? 0.5 : 1);
    if (off > 0) {
      const under = placeFrom(at, SHADOW_BEARING, off);
      const ahead = placeFrom(heading, SHADOW_BEARING, off);
      items.points.push({ at: [under[0], under[1], 0], toward: [ahead[0], ahead[1], 0], size, shape: shape + DRONE_SHAPE.shadowOf, colour: COLOURS.shadow, alpha: 0.32, what: "droneShadow" });
    }
    items.points.push({ at, toward: heading, size: diving ? size * 1.1 : size, shape, colour: COLOURS.drone, alpha: 1, what: "drone" });
    // Its light, over it: a red one blinking at its tail, or the glow of its dive.
    const blinking = diving || Math.sin((seconds * 5 + entry.blink) * Math.PI * 2) > -0.2;
    if (blinking) items.points.push({ at: diving ? at : tail, size: diving ? size * 0.9 : size * 0.38, shape: 0, colour: diving ? COLOURS.fire : COLOURS.droneLight, alpha: 0.95, what: "droneLight" });
  }
  return items;
};

// A Tesla coil's lightning at one it shoots down: its coil gathers a charge for
// `seconds` before they meet, then a bolt leaps from it to where the strike is
// and holds there, changing its shape TESLA.flickers times a second and forking
// once, and dies away; the coil glows on a moment after. `since` as for an
// interceptor. Each shape is drawn from `seed` and the moment, so it is the
// same every time it is played.
const lightningOf = (items, coil, met, since) => {
  const charge = 1 + since / coil.seconds;
  if (charge < 0) return;
  const base = [unwrap(coil.from[0], met[0]), coil.from[1], 0];
  const lit = since >= 0 && since < TESLA.lingers;
  const after = since - TESLA.lingers;
  // The coil: a glow that gathers, flares while it fires, and fades.
  const glow = since < 0 ? easeOut(charge) : lit ? 1 : 1 - clamp(after / 0.6, 0, 1);
  if (glow > 0) {
    const flick = 0.85 + 0.15 * chance(coil.seed, Math.floor((since + 10) * TESLA.flickers), "coil");
    items.points.push({ at: base, size: (8 + 22 * glow) * flick, shape: 0, colour: COLOURS.boltGlow, alpha: 0.75 * glow, what: "interceptor" });
    items.points.push({ at: base, size: 4 + 7 * glow, shape: 2, colour: COLOURS.bolt, alpha: glow, what: "interceptor" });
  }
  // Sparks that crawl round it while it charges.
  if (since < 0) {
    for (let spark = 0; spark < 3; spark += 1) {
      const moment = Math.floor((since + 10) * TESLA.flickers);
      if (chance(coil.seed, moment, `spark ${spark}`) > 0.55 + 0.35 * (1 - charge)) continue;
      const off = placeFrom(base, chance(coil.seed, moment, `spark at ${spark}`) * 360, 1.5 + 3 * chance(coil.seed, moment, `spark far ${spark}`));
      items.points.push({ at: [off[0], off[1], 0], size: 4, shape: 2, colour: COLOURS.bolt, alpha: 0.8, what: "interceptor" });
    }
    return;
  }
  if (!lit) return;
  const fade = 1 - clamp((since - TESLA.lingers * 0.6) / (TESLA.lingers * 0.4), 0, 1);
  const moment = Math.floor(since * TESLA.flickers);
  // The bolt: from the coil to where the strike is, every bend a little aside, most in its middle.
  const dx = met[0] - base[0];
  const dy = met[1] - base[1];
  const length = Math.hypot(dx, dy) || 1e-6;
  const side = [-dy / length, dx / length];
  const bolt = (from, to, bends, strays, key) => {
    const points = [];
    for (let step = 0; step <= bends; step += 1) {
      const part = step / bends;
      const swing = step === 0 || step === bends ? 0 : (chance(coil.seed, moment, `${key} ${step}`) - 0.5) * 2 * strays * Math.sin(Math.PI * part);
      const lng = from[0] + (to[0] - from[0]) * part + side[0] * swing * length;
      const lat = from[1] + (to[1] - from[1]) * part + side[1] * swing * length;
      points.push([lng, lat, from[2] + (to[2] - from[2]) * part]);
    }
    return points;
  };
  const main = bolt(base, met, TESLA.bends, TESLA.strays, "bolt");
  const draw = (points, scale) => {
    items.ribbons.push({ points, width: TESLA.glowPx * scale, colour: COLOURS.boltGlow, from: 0.5 * fade, to: 0.5 * fade, what: "interceptor" });
    items.ribbons.push({ points, width: TESLA.corePx * scale, colour: COLOURS.bolt, from: fade, to: fade, what: "interceptor" });
  };
  draw(main, 1);
  // A fork off it, from a bend part of the way up, that dies out into the air.
  const at = 3 + Math.floor(chance(coil.seed, moment, "fork at") * (TESLA.bends - 6));
  const start = main[at];
  const turn = (chance(coil.seed, moment, "fork turn") - 0.5) * 1.4;
  const reach = 0.25 + 0.2 * chance(coil.seed, moment, "fork reach");
  const end = [
    start[0] + (dx * Math.cos(turn) - dy * Math.sin(turn)) * reach,
    start[1] + (dx * Math.sin(turn) + dy * Math.cos(turn)) * reach,
    start[2] + (met[2] - base[2]) * reach * 0.6,
  ];
  draw(bolt(start, end, 5, 0.12, "fork"), 0.6);
  // Where it strikes, a white flash.
  items.points.push({ at: met, size: 16 + 10 * chance(coil.seed, moment, "flash"), shape: 2, colour: COLOURS.bolt, alpha: fade, what: "interceptor" });
};

// What is sent up at one that is intercepted: it leaves the ground `seconds`
// before the two meet and climbs to where they do, a cold streak against the
// fire of the attack. `since` is the time since they met (under nothing before).
const interceptorOf = (items, meets, met, since) => {
  if (!meets) return;
  if (meets.kind === "tesla") {
    lightningOf(items, meets, met, since);
    return;
  }
  const gone = 1 + since / meets.seconds;
  if (gone < 0) return;
  const from = [unwrap(meets.from[0], met[0]), meets.from[1]];
  const at = (part) => {
    const share = clamp(part, 0, 1);
    return [from[0] + (met[0] - from[0]) * share, from[1] + (met[1] - from[1]) * share, met[2] * share];
  };
  const trail = (first, last, alpha) => {
    const points = [];
    for (let step = 0; step <= 8; step += 1) points.push(at(first + ((last - first) * step) / 8));
    // (A pale streak with a blue one under it, so that it is seen over pale ground as over dark.)
    items.ribbons.push({ points, width: 5.5, colour: COLOURS.interceptorGlow, from: 0, to: alpha * 0.55, what: "interceptor" });
    items.ribbons.push({ points, width: 2.2, colour: COLOURS.interceptor, from: 0, to: alpha, what: "interceptor" });
  };
  if (gone <= 1) {
    trail(Math.max(0, gone - 0.5), gone, 0.95);
    items.points.push({ at: at(gone), size: 15, shape: 0, colour: COLOURS.interceptorGlow, alpha: 0.6, what: "interceptor" });
    items.points.push({ at: at(gone), size: INTERCEPTOR_HEAD_PX, shape: 0, colour: COLOURS.interceptor, alpha: 1, what: "interceptor" });
    // The fire of its own launch, on the ground.
    if (gone < 0.3) items.points.push({ at: at(0), size: 7 + 13 * (1 - gone / 0.3), shape: 2, colour: COLOURS.interceptor, alpha: 0.9 * (1 - gone / 0.3), what: "interceptor" });
    return;
  }
  // Its trail hangs a moment where the two met.
  if (since < 0.7) trail(0.5, 1, 0.8 * (1 - since / 0.7));
};

// One shot down: a flash in the air where it was and a ring that opens round
// it; then the smoke of it, and what is left of it falling to the ground, on
// the way it was going (`ahead` is a place farther along that way). An
// aircraft's wreck goes down with them, turning (`plane` is how large it was drawn).
const airBurst = (items, at, since, { kmPerPixel = 0, ahead = at, id = "", index = 0, plane = 0 } = {}) => {
  if (since < 0) return;
  if (since <= AIR_BURST_FOR) {
    const left = 1 - since / AIR_BURST_FOR;
    // (The flash is gone before the ring is: what is left is the ring opening, and the smoke.)
    if (since < AIR_FLASH_FOR) items.points.push({ at, size: 16 + 54 * easeOut(since / 0.3), shape: 2, colour: since < 0.22 ? COLOURS.flash : COLOURS.fire, alpha: 1 - since / AIR_FLASH_FOR });
    items.points.push({ at, size: 22 + 74 * easeOut(since / AIR_BURST_FOR), shape: 3, colour: COLOURS.fire, alpha: 0.85 * left });
  }
  if (since > 0.12 && since <= AIR_SMOKE_FOR) {
    items.points.push({ at, size: 12 + 28 * easeOut(since / AIR_SMOKE_FOR), shape: 0, colour: COLOURS.smoke, alpha: 0.5 * (1 - since / AIR_SMOKE_FOR), what: "smoke" });
  }
  if (since > DEBRIS_FALLS) return;
  const fallen = since / DEBRIS_FALLS;
  const course = bearingOf(at, ahead);
  const reach = Math.max(plane > 0 ? DEBRIS_KM.aircraft : DEBRIS_KM.missile, DEBRIS_PX * kmPerPixel);
  // (A piece keeps the height it had less the square of its fall: slowly at first, then fast.)
  const fall = (bearing, far) => (part) => {
    const [lng, lat] = placeFrom(at, bearing, far * part);
    return [lng, lat, at[2] * (1 - part * part)];
  };
  for (let piece = 0; piece < DEBRIS; piece += 1) {
    const where = fall(course + (chance(id, index, `piece way ${piece}`) - 0.5) * 150, reach * (0.35 + 0.65 * chance(id, index, `piece far ${piece}`)));
    const tail = Math.max(0, fallen - 0.22);
    const points = [];
    for (let step = 0; step <= 5; step += 1) points.push(where(tail + ((fallen - tail) * step) / 5));
    items.ribbons.push({ points, width: 1.9, colour: COLOURS.smoke, from: 0, to: 0.8 * (1 - fallen), what: "debris" });
    items.points.push({ at: where(fallen), size: 7.5 - 3.5 * fallen, shape: 0, colour: fallen < 0.55 ? COLOURS.fire : COLOURS.glow, alpha: 1 - fallen * fallen, what: "debris" });
  }
  if (plane > 0) {
    const where = fall(course, reach * 0.9);
    const now = where(fallen);
    const turned = placeFrom(now, course + 70 + 520 * fallen, 1);
    items.points.push({ at: now, toward: [turned[0], turned[1], now[2]], size: plane * (1 - 0.35 * fallen), shape: 1, colour: COLOURS.smoke, alpha: 1 - fallen, what: "wreck" });
  }
};
// A bomb on its way down: from where it was let go to where it bursts.
const falling = (items, from, to, share, size) => {
  // (Faster as it falls. Its landing place is told from where it was let go, should the date line lie between.)
  const lng = unwrap(to[0], from[0]);
  items.points.push({ at: [from[0] + (lng - from[0]) * share, from[1] + (to[1] - from[1]) * share, from[2] * (1 - share * share)], size, shape: 0, colour: COLOURS.bomb, alpha: 1 });
};

// What is drawn of a plan `seconds` after it began:
//   ribbons   [{ points: [[lng, lat, km]...], width (px), colour, from, to }]  (alpha at its first and last point)
//   points    [{ at: [lng, lat, km], toward?: [lng, lat, km], size (px), shape, colour, alpha }]
//             shape 0 a glow, 1 an aircraft (turned the way `toward` lies), 2 a flash, 3 a ring
//   discs     [{ centre: [lng, lat], km, colour, alpha }]
// `kmPerPixel` is the map's scale where the strike is watched: a blast is
// never drawn smaller than can be seen, nor a shadow farther off than looks right.
export const strikeItemsAt = (plan, seconds, { kmPerPixel = 0 } = {}) => {
  const items = { ribbons: [], points: [], discs: [] };
  if (!plan || !(seconds >= 0) || seconds > plan.lasts) return items;
  const scale = Number.isFinite(kmPerPixel) && kmPerPixel > 0 ? kmPerPixel : 0;
  if (plan.beam) return beamItemsAt(items, plan, seconds, scale);
  if (plan.pulse) return pulseItemsAt(items, plan, seconds, scale);
  if (plan.laser) return laserItemsAt(items, plan, seconds, scale);
  if (plan.titan) return titanItemsAt(items, plan, seconds, scale);
  if (plan.fireworks) return fireworksItemsAt(items, plan, seconds, scale);
  if (plan.launch) return launchItemsAt(items, plan, seconds, scale);
  if (plan.swarm) return swarmItemsAt(items, plan, seconds, scale);
  if (plan.tear) return tearItemsAt(items, plan, seconds, scale);
  if (plan.domed) return domeItemsAt(items, plan, seconds);
  // How large an aircraft is drawn: smaller where they have had to be drawn close together.
  const planeSize = scale > 0 ? clamp((plan.gapKm / scale) * 0.85, AIRCRAFT_PX[0], AIRCRAFT_PX[1]) : AIRCRAFT_PX[1];
  for (const entry of plan.units) {
    const share = (seconds - entry.start) / entry.flight;
    if (share < 0) continue;
    const ends = entry.down ?? (plan.aircraft ? FLIES_ON : 1);
    const place = (at) => {
      const [lng, lat] = entry.way(at);
      return [lng, lat, entry.height(at)];
    };
    const flying = share <= ends;
    const head = Math.min(share, ends);
    // Its trail: the last stretch of its way, fading once it is no more.
    const since = (share - ends) * entry.flight;
    const fade = flying ? 1 : 1 - clamp(since / 0.9, 0, 1);
    if (fade > 0) {
      const tail = Math.max(0, head - (plan.aircraft ? 0.12 : TRAIL_SHARE));
      const points = [];
      for (let step = 0; step <= 14; step += 1) points.push(place(tail + ((head - tail) * step) / 14));
      // On a globe a missile's arc is in the air: its shadow follows it over the ground.
      if (!plan.aircraft && !plan.flat) items.ribbons.push({ points: points.map(([lng, lat]) => [lng, lat, 0]), width: 2, colour: COLOURS.shadow, from: 0, to: 0.3 * fade });
      // The glow round a missile's fire, under the trail itself.
      if (!plan.aircraft && flying) items.ribbons.push({ points, width: 7, colour: COLOURS.trail, from: 0, to: 0.22 });
      items.ribbons.push({ points, width: plan.aircraft ? 1.3 : 2.4, colour: plan.aircraft ? COLOURS.contrail : flying ? COLOURS.trail : COLOURS.smoke, from: 0, to: (plan.aircraft ? 0.4 : 0.95) * fade });
    }
    if (flying) {
      if (plan.aircraft) {
        // (An aircraft that has dropped its load goes on, and is lost to sight.)
        const seen = share > 1.04 ? 1 - clamp((share - 1.04) / (FLIES_ON - 1.04), 0, 1) : 1;
        const at = place(head);
        const toward = place(head + 0.012);
        // (Paratroopers' are transports, larger, with a shape and a shadow of their own.)
        const carrier = plan.paratroopers;
        const size = planeSize * (carrier ? TRANSPORT_SHAPE.larger : 1);
        // Its shadow, on the ground a little way off.
        const off = Math.min(at[2] * SHADOW_OF_HEIGHT, scale > 0 ? SHADOW_PX_MOST * scale : Infinity);
        if (off > 0) {
          const under = placeFrom(at, SHADOW_BEARING, off);
          const ahead = placeFrom(toward, SHADOW_BEARING, off);
          items.points.push({ at: [under[0], under[1], 0], toward: [ahead[0], ahead[1], 0], size, shape: carrier ? TRANSPORT_SHAPE.shadow : 1, colour: COLOURS.shadow, alpha: 0.34 * seen });
        }
        items.points.push({ at, toward, size, shape: carrier ? TRANSPORT_SHAPE.plane : 1, colour: carrier ? COLOURS.transport : COLOURS.aircraft, alpha: seen });
      } else {
        items.points.push({ at: place(head), size: 9, shape: 0, colour: COLOURS.head, alpha: 1 });
        // The fire of its launch, while it is still low; from a submarine, the water it breaks.
        if (share < 0.07) items.points.push({ at: place(0), size: 16 * (1 - share / 0.07) + 6, shape: 2, colour: COLOURS.trail, alpha: 1 - share / 0.07 });
        if (plan.weapon === "submarine missile" && share < 0.16) items.points.push({ at: place(0), size: 14 + 40 * easeOut(share / 0.16), shape: 3, colour: COLOURS.splash, alpha: 0.8 * (1 - share / 0.16) });
      }
    }
    if (entry.down !== null) {
      // It is intercepted: what brings it down climbs to meet it, and it blows
      // up in the air where they meet. Nothing of it arrives.
      const met = place(entry.down);
      const sinceMet = (share - entry.down) * entry.flight;
      if (entry.dome) {
        domeHit(items, entry.dome, met, sinceMet);
        continue;
      }
      interceptorOf(items, entry.interceptor, met, sinceMet);
      airBurst(items, met, sinceMet, { kmPerPixel: scale, ahead: place(entry.down + 0.03), id: plan.id, index: entry.index, plane: plan.aircraft ? planeSize : 0 });
      continue;
    }
    // It arrives.
    if (!plan.aircraft) {
      // (Where its own way ends: the same place as `lands`, told as the way tells its longitudes.)
      const landed = (share - 1) * entry.flight;
      if (landed < 0) continue;
      const ended = entry.way(1);
      if (plan.nuclear) nuclearBlast(items, ended, landed, scale);
      else if (plan.gravity) gravityBlast(items, plan, entry, ended, landed, scale);
      else if (plan.prank) prankBurst(items, plan, entry, ended, landed, scale);
      else if (plan.cloud) cloudOver(items, plan, entry, ended, landed, scale);
      else burst(items, ended, landed, scale, 1.25);
      continue;
    }
    if (plan.nuclear) {
      // One bomb, from the first of them to get there.
      if (entry.index !== plan.bomber) continue;
      const fell = ((share - NUCLEAR_BOMB_FROM) * entry.flight) / NUCLEAR_BOMB_FALLS;
      if (fell >= 0 && fell < 1) falling(items, place(NUCLEAR_BOMB_FROM), plan.to, fell, 7);
      nuclearBlast(items, plan.to, (fell - 1) * NUCLEAR_BOMB_FALLS, scale);
      continue;
    }
    if (plan.paratroopers) {
      chutesFrom(items, plan, entry, share, place, scale);
      continue;
    }
    // A stick of bombs from each, let go as it comes over and bursting where they fall.
    for (let bomb = 0; bomb < BOMBS; bomb += 1) {
      const from = BOMB_FROM + bomb * BOMB_GAP;
      const fell = ((share - from) * entry.flight) / BOMB_FALLS;
      if (fell < 0) continue;
      const at = placeFrom(entry.lands, chance(plan.id, entry.index, `bomb${bomb}`) * 360, 4 + 14 * chance(plan.id, entry.index, `far${bomb}`));
      if (fell < 1) falling(items, place(from), at, fell, 4.5);
      else burst(items, at, (fell - 1) * BOMB_FALLS, scale);
    }
  }
  return items;
};

// The paratroopers from one aircraft, now that it is `share` of its way along
// (`place(share)` is where it is then).
const chutesFrom = (items, plan, entry, share, place, scale) => {
  const high = CHUTES.highPx * (scale || 0.5);
  const drift = Math.max(CHUTES.driftKm, CHUTES.driftPx * scale);
  const wind = chance(plan.id, 0, "wind") * 360;
  // (The stretch they jump over, as shares of its way: from a little before the target to a little past it.)
  const zone = Math.max(CHUTES.zoneKm, CHUTES.zonePx * scale) / Math.max(plan.km, 1);
  const first = Math.max(0.5, 1 - zone);
  const last = 1 + zone * CHUTES.past;
  for (let man = 0; man < CHUTES.each; man += 1) {
    const jumps = first + ((last - first) * man) / Math.max(1, CHUTES.each - 1);
    const since = (share - jumps) * entry.flight;
    if (since < 0) continue;
    const key = (what) => chance(plan.id, entry.index * 100 + man, what);
    const out = place(jumps);
    const landsAt = placeFrom(placeFrom(out, wind, drift * (0.6 + 0.8 * key("drift"))), key("scatter") * 360, drift * 0.5 * key("scatterBy"));
    const falling = clamp(since / CHUTES.falls, 0, 1);
    const ground = [out[0] + (unwrap(landsAt[0], out[0]) - out[0]) * falling, out[1] + (landsAt[1] - out[1]) * falling];
    const sway = Math.sin(since * 2.2 + man) * drift * 0.12 * (1 - falling);
    const under = placeFrom(ground, wind + 90, sway);
    // (A stick stays together on the ground, and goes from sight together: after its last man is down, and a while.)
    const lastDown = (last - jumps) * entry.flight + CHUTES.falls;
    const left = since < CHUTES.falls ? 1 : 1 - clamp((since - lastDown - CHUTES.stay + 0.8) / 0.8, 0, 1);
    if (left <= 0) continue;
    if (since < CHUTES.falls) {
      // Coming down: the canopy, the soldier hanging under it (south of it, as he is seen from the south), its shadow.
      const height = plan.flat ? high * (1 - falling) : Math.max(0, (out[2] ?? 3) * (1 - falling));
      const up = plan.flat ? placeFrom(under, 0, high * (1 - falling) * CHUTES.lean) : under;
      const at = [up[0], up[1], plan.flat ? 2 : 2 + height];
      const open = easeOut(clamp(since / CHUTES.opens, 0, 1));
      const size = CHUTES.px * (0.3 + 0.7 * open);
      const px = scale || 0.5;
      items.points.push({ at: [under[0], under[1], 0], size: size * 0.8, shape: 0, colour: COLOURS.shadow, alpha: 0.25 * open, what: "chuteShadow" });
      // The soldier hangs below the canopy (south of it, as seen from the south; on a globe, lower).
      const below = plan.flat ? placeFrom(at, 180, (size * 0.5 + CHUTES.man * 0.5) * px) : at;
      const hangs = [below[0], below[1], plan.flat ? 2 : Math.max(2, at[2] - 0.4)];
      const upright = (place) => { const north = placeFrom(place, 0, px); return [north[0], north[1], place[2]]; };
      // Its rigging: lines from the hem down to his shoulders.
      if (open > 0.3) {
        const hem = placeFrom(at, 180, size * 0.18 * px);
        for (const side of [-1, -0.35, 0.35, 1]) {
          const edge = placeFrom(hem, 90 * Math.sign(side), Math.abs(side) * size * 0.45 * px);
          const shoulder = placeFrom(hangs, 0, CHUTES.man * 0.3 * px);
          items.ribbons.push({ points: [[edge[0], edge[1], at[2]], [shoulder[0], shoulder[1], hangs[2]]], width: 0.9, colour: COLOURS.rigging, from: 0.7 * open, to: 0.7 * open, what: "rigging" });
        }
      }
      items.points.push({ at: hangs, toward: upright(hangs), size: CHUTES.man, shape: CHUTE_SHAPE.soldier, colour: COLOURS.soldier, alpha: 1, what: "soldier" });
      items.points.push({ at, toward: upright(at), size, shape: CHUTE_SHAPE.canopy, colour: COLOURS.canopy, alpha: open, what: "canopy" });
      continue;
    }
    // Landed: a puff of dust, the canopy lying beside him, and the soldier there.
    const down = since - CHUTES.falls;
    if (down < 0.7) items.points.push({ at: [under[0], under[1], 2], size: 8 + 14 * easeOut(down / 0.7), shape: 0, colour: COLOURS.dust, alpha: 0.7 * (1 - down / 0.7), what: "landing" });
    // (The canopy lies crumpled downwind of him, and he stands.)
    const px = scale || 0.5;
    const lying = placeFrom(under, wind, CHUTES.px * 0.6 * px);
    items.points.push({ at: [lying[0], lying[1], 1], size: CHUTES.px * 0.55, shape: 2, colour: COLOURS.canopy, alpha: 0.8 * left * (1 - clamp(down / 1.5, 0, 0.5)), what: "canopy" });
    const north = placeFrom(under, 0, px);
    items.points.push({ at: [under[0], under[1], 2], toward: [north[0], north[1], 2], size: CHUTES.man, shape: CHUTE_SHAPE.soldier, colour: COLOURS.soldier, alpha: left, what: "soldier" });
  }
};

// What is seen of a beam (planBeam) `seconds` after it began.
const beamItemsAt = (items, plan, seconds, scale) => {
  const atLeast = (km, pixels) => Math.max(km, pixels * scale);
  for (const entry of plan.units) {
    const since = seconds - entry.start;
    if (since < 0) continue;
    const place = (at) => {
      const [lng, lat] = entry.way(at);
      return [lng, lat, entry.height(at)];
    };
    const top = place(0);
    const ends = entry.down ?? 1;
    const fired = since - BEAM.gathers;
    const held = fired - BEAM.drops;
    // How bright it is: full while it is held, then fading out.
    const bright = fired < 0 ? 0 : 1 - clamp((held - BEAM.holds) / BEAM.fades, 0, 1);
    // (A flicker of its own, the same every time it is played.)
    const flicker = 0.9 + 0.1 * Math.sin(since * 47 + entry.index * 1.7);
    // It gathers where it comes from, and burns there while it is held.
    if (bright > 0 || fired < 0) {
      const gathered = fired < 0 ? easeOut(since / BEAM.gathers) : 1;
      const left = fired < 0 ? 1 : bright;
      items.points.push({ at: top, size: (8 + 26 * gathered) * flicker, shape: 0, colour: COLOURS.beamGlow, alpha: 0.7 * left, what: "beam" });
      items.points.push({ at: top, size: 4 + 9 * gathered, shape: 2, colour: COLOURS.beam, alpha: left, what: "beam" });
    }
    if (fired < 0) {
      // While it gathers, a faint line shows where it will come down.
      const points = [];
      for (let step = 0; step <= 12; step += 1) points.push(place((ends * step) / 12));
      items.ribbons.push({ points, width: 1, colour: COLOURS.beamGlow, from: 0.05, to: 0.35 * easeOut(since / BEAM.gathers), what: "beam" });
      continue;
    }
    // It comes down in a moment and holds.
    if (bright > 0) {
      const reach = ends * easeOut(fired / BEAM.drops);
      const points = [];
      for (let step = 0; step <= 16; step += 1) points.push(place((reach * step) / 16));
      // On a globe its shadow lies on the ground under it.
      if (!plan.flat) items.ribbons.push({ points: points.map(([lng, lat]) => [lng, lat, 0]), width: 2, colour: COLOURS.shadow, from: 0.1, to: 0.3 * bright, what: "beam" });
      items.ribbons.push({ points, width: BEAM.glowPx * flicker, colour: COLOURS.beamGlow, from: 0.3 * bright, to: 0.5 * bright, what: "beam" });
      items.ribbons.push({ points, width: BEAM.corePx, colour: COLOURS.beam, from: 0.85 * bright, to: bright, what: "beam" });
    }
    if (held < 0) continue;
    if (entry.down !== null) {
      // Deflected: a shield ripples where it is met, and nothing under it burns.
      const met = place(entry.down);
      if (bright > 0) items.points.push({ at: met, size: (18 + 10 * Math.sin(held * 9)) * flicker, shape: 2, colour: COLOURS.beam, alpha: 0.9 * bright, what: "beam" });
      const pulses = 3;
      for (let pulse = 0; pulse < pulses; pulse += 1) {
        const ring = held - pulse * ((BEAM.holds + BEAM.fades) / pulses);
        if (ring < 0 || ring > 1.2) continue;
        items.points.push({ at: met, size: 24 + 80 * easeOut(ring / 1.2), shape: 3, colour: COLOURS.interceptor, alpha: 0.85 * (1 - ring / 1.2), what: "shield" });
      }
      continue;
    }
    // It comes down: a flash, a fire held under it, a wave over the ground, and a scorch that cools.
    const at = entry.way(1);
    if (held < 0.6) items.points.push({ at: [at[0], at[1], 3], size: 28 + 46 * easeOut(held / 0.25), shape: 2, colour: COLOURS.beam, alpha: 1 - held / 0.6 });
    if (bright > 0) {
      items.discs.push({ centre: at, km: atLeast(BEAM.fire, BEAM.firePx) * (0.3 + 0.7 * easeOut(held / 0.5)) * flicker, colour: COLOURS.beam, alpha: 0.55 * bright });
      items.discs.push({ centre: at, km: atLeast(BEAM.fire, BEAM.firePx) * 1.6 * easeOut(held / 0.9), colour: COLOURS.fire, alpha: 0.5 * bright });
    }
    if (held < BEAM.waveFor) {
      const gone = held / BEAM.waveFor;
      waveRing(items, at, Math.max(1, atLeast(BEAM.wave, BEAM.wavePx) * easeOut(gone)), 2.6, (1 - gone) * (1 - gone));
    }
    const cooling = held - BEAM.holds;
    if (held < BEAM.holds + BEAM.fades + BEAM.scorchFor) {
      const left = cooling < 0 ? 1 : 1 - clamp(cooling / (BEAM.fades + BEAM.scorchFor), 0, 1);
      items.discs.push({ centre: at, km: atLeast(BEAM.scorch, BEAM.scorchPx), colour: COLOURS.scorch, alpha: 0.6 * left * Math.min(1, held / 0.4) });
    }
  }
  return items;
};

// What is seen of a pulse (planPulse) `seconds` after it began.
const pulseItemsAt = (items, plan, seconds, scale) => {
  const reach = Math.max(PULSE.reach, PULSE.reachPx * scale);
  for (const entry of plan.units) {
    const since = seconds - entry.start;
    if (since < 0) continue;
    const ground = entry.lands;
    const burst = [ground[0], ground[1], entry.height()];
    const fired = since - PULSE.gathers;
    // (A flicker of its own, the same every time it is played.)
    const flicker = 0.85 + 0.15 * Math.sin(since * 53 + entry.index * 2.3);
    // It gathers: a cold point brightening high over the place.
    if (fired < 0) {
      const gathered = easeOut(since / PULSE.gathers);
      items.points.push({ at: burst, size: (6 + 22 * gathered) * flicker, shape: 0, colour: COLOURS.pulseGlow, alpha: 0.4 + 0.5 * gathered, what: "pulse" });
      items.points.push({ at: burst, size: 3 + 6 * gathered, shape: 2, colour: COLOURS.pulse, alpha: 0.5 + 0.5 * gathered, what: "pulse" });
      // The place's lights, still on.
      lightsOf(items, plan, entry, ground, reach, -1);
      continue;
    }
    // The flash where it bursts.
    if (fired < PULSE.flash) {
      const gone = fired / PULSE.flash;
      items.points.push({ at: burst, size: 40 + 90 * easeOut(gone), shape: 0, colour: COLOURS.pulseGlow, alpha: 0.8 * (1 - gone), what: "pulse" });
      items.points.push({ at: burst, size: 18 + 30 * easeOut(gone), shape: 2, colour: COLOURS.pulse, alpha: 1 - gone, what: "pulse" });
    }
    const stopped = entry.down !== null;
    const edge = reach * (stopped ? entry.down : 1);
    // Rings of charge racing out over the ground (on a shield, stopped short of the place's edge).
    for (let ring = 0; ring < PULSE.rings; ring += 1) {
      const out = fired - ring * PULSE.ringGap;
      if (out < 0 || out > PULSE.ringFor) continue;
      const gone = out / PULSE.ringFor;
      const km = Math.max(1, edge * easeOut(gone));
      const fade = (1 - gone) * (1 - gone);
      const points = ringOf(ground, km, 3);
      items.ribbons.push({ points, width: 12, colour: COLOURS.pulseGlow, from: 0.32 * fade, to: 0.32 * fade, what: "pulse" });
      items.ribbons.push({ points, width: 3, colour: COLOURS.pulse, from: 0.95 * fade, to: 0.95 * fade, what: "pulse" });
    }
    if (stopped) {
      // Stopped: a shield ripples where the charge breaks on it, and the lights stay on.
      for (let pulse = 0; pulse < 3; pulse += 1) {
        const ring = fired - pulse * 0.4;
        if (ring < 0 || ring > 1.2) continue;
        items.points.push({ at: [ground[0], ground[1], entry.height()], size: 30 + 90 * easeOut(ring / 1.2), shape: 3, colour: COLOURS.interceptor, alpha: 0.85 * (1 - ring / 1.2), what: "shield" });
      }
      lightsOf(items, plan, entry, ground, reach, -1);
      continue;
    }
    // Arcs crackle inside the rings, a few at a time, never the same twice in a row.
    if (fired < PULSE.arcsFor) {
      const beat = Math.floor(fired * 14);
      const spread = reach * easeOut(Math.min(1, fired / PULSE.ringFor));
      for (let arc = 0; arc < PULSE.arcs; arc += 1) {
        if (chance(plan.id, entry.index * 100 + arc, `beat${beat}`) < 0.45) continue;
        const bearing = chance(plan.id, entry.index * 100 + arc, "arc") * 360;
        const length = spread * (0.35 + 0.6 * chance(plan.id, entry.index * 100 + arc, "long"));
        const points = [];
        for (let step = 0; step <= 6; step += 1) {
          const jag = step === 0 || step === 6 ? 0 : (chance(plan.id, entry.index * 100 + arc, `jag${beat}-${step}`) - 0.5) * 34;
          const [lng, lat] = placeFrom(ground, bearing + jag, (length * step) / 6);
          points.push([lng, lat, 3]);
        }
        const fade = 1 - fired / PULSE.arcsFor;
        items.ribbons.push({ points, width: 4, colour: COLOURS.pulseGlow, from: 0.35 * fade, to: 0.1 * fade, what: "arc" });
        items.ribbons.push({ points, width: 1.3, colour: COLOURS.pulse, from: 0.95 * fade, to: 0.3 * fade, what: "arc" });
      }
    }
    // The place goes dark under the rings, stays dark, then its power comes back.
    const dark = fired - PULSE.flash;
    const spread = reach * 0.85 * easeOut(Math.min(1, fired / (PULSE.ringFor * 0.8)));
    const coming = dark - PULSE.darkFor;
    const left = coming < 0 ? 1 : 1 - clamp(coming / PULSE.wakes, 0, 1);
    if (left > 0) {
      const shade = PULSE.dark * left * Math.min(1, fired / 0.4);
      // (A wider, fainter shade round it, so its edge is soft.)
      items.discs.push({ centre: ground, km: Math.max(1, spread * 1.18), colour: COLOURS.blackout, alpha: shade * 0.35 });
      items.discs.push({ centre: ground, km: Math.max(1, spread), colour: COLOURS.blackout, alpha: shade });
    }
    lightsOf(items, plan, entry, ground, reach, fired);
  }
  return items;
};

// The lights of a place a pulse bursts over: warm points scattered round it
// that flicker and go out as the charge reaches them, and come back on one by
// one when its power returns. `fired` is the time since it burst (below 0, not
// yet: every light is on).
const lightsOf = (items, plan, entry, ground, reach, fired) => {
  for (let light = 0; light < PULSE.lights; light += 1) {
    const key = entry.index * 100 + light;
    const away = reach * 0.8 * Math.sqrt(chance(plan.id, key, "lightAway"));
    const [lng, lat] = placeFrom(ground, chance(plan.id, key, "lightBearing") * 360, away);
    // The charge reaches it as the first ring passes, and it goes out soon after.
    const reached = PULSE.flash * 0.5 + PULSE.ringFor * Math.sqrt(away / (reach * 0.8 || 1)) * 0.55;
    const back = PULSE.flash + PULSE.darkFor + PULSE.wakes * chance(plan.id, key, "lightBack");
    const steady = 0.75 + 0.25 * chance(plan.id, key, "lightGlow");
    let alpha = steady;
    if (fired >= 0) {
      if (fired >= reached + 0.35 && fired < back) alpha = 0;
      else if (fired >= reached && fired < reached + 0.35) alpha = chance(plan.id, key, `flicker${Math.floor(fired * 20)}`) < 0.5 ? 0 : steady;
      else if (fired >= back) alpha = steady * clamp((fired - back) / 0.3, 0, 1);
    }
    if (alpha > 0) {
      // A warm glow with a bright point in it, so it is seen on pale ground as on dark.
      items.points.push({ at: [lng, lat, 2], size: 11 + 5 * chance(plan.id, key, "lightSize"), shape: 0, colour: COLOURS.lights, alpha, what: "lights" });
      items.points.push({ at: [lng, lat, 2], size: 3.2, shape: 2, colour: COLOURS.lightCore, alpha, what: "light" });
    }
  }
};

// ---- a reality tear ----------------------------------------------------------------------

// Its crack: the jagged line it rips along, as `TEAR.jags + 1` points from one
// end to the other, each with how wide the rift is there (a share of its
// widest: nothing at its ends, most near its middle).
const tearSpine = (plan, entry, at, length) => {
  const spine = [];
  for (let jag = 0; jag <= TEAR.jags; jag += 1) {
    const along = -1 + (2 * jag) / TEAR.jags;
    const taper = 1 - along * along;
    // Zig and zag, each a little different: never off its ends.
    const turn = chance(plan.id, entry.index * 100 + jag, "jagWay") < 0.7 ? (jag % 2 === 0 ? 1 : -1) : (jag % 2 === 0 ? -1 : 1);
    const aside = turn * (0.25 + 0.75 * chance(plan.id, entry.index * 100 + jag, "jag")) * length * 0.032 * Math.sqrt(taper);
    const on = placeFrom(at, entry.axis, (along * length) / 2);
    const place = placeFrom(on, entry.axis + 90, aside);
    spine.push({ along, place, wide: taper ** 0.6 * (0.72 + 0.28 * chance(plan.id, entry.index * 100 + jag, "wide")) });
  }
  return spine;
};
// A place on the crack, `along` from -1 to 1, and how wide the rift is there.
const onSpine = (spine, along) => {
  const at = clamp((along + 1) / 2, 0, 1) * (spine.length - 1);
  const low = Math.min(spine.length - 2, Math.floor(at));
  const part = at - low;
  const a = spine[low];
  const b = spine[low + 1];
  return { place: [a.place[0] + (unwrap(b.place[0], a.place[0]) - a.place[0]) * part, a.place[1] + (b.place[1] - a.place[1]) * part], wide: a.wide + (b.wide - a.wide) * part };
};
// One lip of the rift, gaping `gape` km at its widest, on `side` (1 or -1), shifted `shift` km along it.
const tearLip = (spine, axis, gape, side, shift = 0, share = 1) => spine
  .filter((point) => Math.abs(point.along) <= share + 1e-9)
  .map((point) => {
    const out = placeFrom(point.place, axis + 90 * side, gape * point.wide);
    const moved = shift ? placeFrom(out, axis, shift) : out;
    return [moved[0], moved[1], 2];
  });

// What is drawn of a reality tear at a moment, and what of it breaks out onto
// the screen: `items.screen`, one for each tear whose screen is breaking, as
// { at, toward, crack, gape, glitch, shake, beat, seed } (StrikeLayers.jsx).
const tearItemsAt = (items, plan, seconds, scale) => {
  items.screen = [];
  const length = Math.max(TEAR.lengthKm, TEAR.lengthPx * scale);
  const widest = Math.max(TEAR.wideKm, TEAR.widePx * scale);
  // (A shift of a few px of the screen, or of a km where it cannot be told.)
  const px = (pixels) => Math.max(pixels * scale, pixels * 0.6);
  for (const entry of plan.units) {
    const since = seconds - entry.start;
    if (since < 0) continue;
    const at = entry.lands;
    const axis = entry.axis;
    const spine = tearSpine(plan, entry, at, length);
    const key = (index, what) => chance(plan.id, entry.index * 1000 + index, what);
    // A flicker of its own: the same at the same moment every time it is played.
    const beat = Math.floor(since * 20);
    const flick = (what) => chance(plan.id, entry.index, `${what}${beat}`);
    const stopped = entry.down !== null;
    const spineOf = (share) => spine.filter((point) => Math.abs(point.along) <= share + 1e-9).map((point) => [point.place[0], point.place[1], 2]);
    const opened = since - TEAR.flickers;
    const screen = { at: [at[0], at[1]], toward: placeFrom(at, axis, length / 2), crack: 0, gape: 0, glitch: 0, shake: 0, beat, seed: `${plan.id}|${entry.index}` };

    // It glitches: a hairline crack spreading out from the middle, flickering, doubled in red and cyan, with static round it.
    if (opened < 0) {
      const grown = easeOut(since / TEAR.flickers);
      const share = 0.25 + 0.75 * grown;
      const line = spineOf(share);
      const on = flick("on") > 0.3;
      const split = px(flick("split") > 0.6 ? 4 : 1.5);
      items.discs.push({ centre: at, km: length * 0.3, colour: COLOURS.tearGlow, alpha: 0.1 * grown });
      items.ribbons.push({ points: line, width: 1.6, colour: COLOURS.tearRim, from: on ? 0.9 : 0.25, to: on ? 0.9 : 0.25, what: "tear" });
      items.ribbons.push({ points: line.map((point) => [...placeFrom(point, axis + 90, split), 2]), width: 1.4, colour: COLOURS.tearRed, from: 0.5, to: 0.5, what: "glitch" });
      items.ribbons.push({ points: line.map((point) => [...placeFrom(point, axis - 90, split), 2]), width: 1.4, colour: COLOURS.tearCyan, from: 0.5, to: 0.5, what: "glitch" });
      for (let bit = 0; bit < 14; bit += 1) {
        if (chance(plan.id, entry.index * 1000 + bit, `static${beat}`) < 0.45) continue;
        const where = placeFrom(placeFrom(at, axis, (key(bit, "staticAlong") - 0.5) * length * share), axis + 90, (key(bit, "staticAside") - 0.5) * length * 0.5);
        const colour = [COLOURS.tearRim, COLOURS.tearMagenta, COLOURS.tearCyan][Math.floor(chance(plan.id, entry.index * 1000 + bit, `staticColour${beat}`) * 3)];
        items.points.push({ at: [where[0], where[1], 2], size: 3 + 3 * key(bit, "staticSize"), shape: 2, colour, alpha: 0.85, what: "static" });
      }
      if (!stopped) {
        screen.glitch = flick("screen") > 0.75 ? 0.35 : 0.08 * grown;
        items.screen.push(screen);
      }
      continue;
    }

    // One that is stopped: it gapes a little, a shield ripples round it, and it is stitched shut again. The screen is left alone.
    if (stopped) {
      const gape = widest * entry.down * easeOut(clamp(opened / TEAR.rips, 0, 1)) * (1 - clamp((opened - TEAR.rips) / 0.5, 0, 1));
      if (gape > 0.01) drawRift(items, plan, entry, spine, axis, gape, 1, since, flick, px);
      if (opened < 1.4) {
        const out = clamp(opened / 0.8, 0, 1);
        glowRing(items, at, length * 0.55 * (0.6 + 0.4 * out), 2.5, 0.8 * (1 - opened / 1.4), { colour: COLOURS.pulse, glow: COLOURS.pulseGlow, what: "shield" });
      }
      continue;
    }

    const shut = since - TEAR_SEALS;
    const sealed = shut - TEAR.seals;
    // How wide it gapes, as a share of its widest: ripping open, breathing while it holds, snapping shut.
    const gaping = opened < TEAR.rips
      ? easeOut(opened / TEAR.rips) * 1.12
      : shut < 0
        ? 1 + 0.07 * Math.sin(since * 6) + 0.04 * Math.sin(since * 17)
        : sealed < 0
          ? 1 - (shut / TEAR.seals) ** 2
          : 0;
    const share = opened < TEAR.rips ? 0.7 + 0.3 * easeOut(opened / TEAR.rips) : 1;

    // The flash and the ring as it rips.
    if (opened < 0.5) {
      items.points.push({ at: [at[0], at[1], 3], size: 30 + 120 * easeOut(opened / 0.2), shape: 2, colour: COLOURS.tearRim, alpha: 1 - opened / 0.5, what: "tear" });
    }
    if (opened < 0.7) glowRing(items, at, length * 0.65 * easeOut(opened / 0.7), 3, 0.9 * (1 - opened / 0.7), { colour: COLOURS.tearRim, glow: COLOURS.tearGlow, what: "tear" });

    if (gaping > 0.005) {
      drawRift(items, plan, entry, spine, axis, widest * gaping, share, since, flick, px);
      // Space ripples round it while it is open, rings drawing in on it.
      if (shut < 0) {
        for (let ring = 0; ring < 3; ring += 1) {
          const drawn = ((since * 0.45 + ring / 3) % 1);
          glowRing(items, at, length * (0.95 - 0.45 * drawn), 1.4, 0.3 * Math.sin(Math.PI * drawn), { colour: COLOURS.tearGlow, glow: COLOURS.nebula, what: "lensing" });
        }
      }
      // Pieces of the map round it torn off and dragged in, faster as they near it.
      for (let shard = 0; shard < TEAR.shards; shard += 1) {
        const begins = 0.1 + key(shard, "shardBegins") * TEAR.holds * 0.85;
        const pulled = 0.9 + 0.8 * key(shard, "shardPull");
        const gone = (opened - begins) / pulled;
        if (gone < 0 || gone > 1 || shut > 0) continue;
        const along = (key(shard, "shardAlong") - 0.5) * 1.6;
        const side = key(shard, "shardSide") < 0.5 ? 1 : -1;
        const far = widest * (1.6 + 3.5 * key(shard, "shardFar"));
        const target = onSpine(spine, along);
        const where = (part) => {
          const drawn = part * part;
          const swirl = 70 * drawn * side;
          return placeFrom(target.place, axis + 90 * side + swirl, far * (1 - drawn) + widest * target.wide * 0.2);
        };
        const now = where(gone);
        const trail = [];
        for (let step = 6; step >= 0; step -= 1) {
          const back = where(Math.max(0, gone - step * 0.035));
          trail.push([back[0], back[1], 2]);
        }
        items.ribbons.push({ points: trail, width: 3, colour: COLOURS.tearGlow, from: 0, to: 0.55, what: "shard" });
        items.points.push({ at: [now[0], now[1], 2], size: 8 - 5 * gone, shape: 2, colour: COLOURS.paper, alpha: 1, what: "shard" });
        if (gone > 0.92) items.points.push({ at: [now[0], now[1], 3], size: 10, shape: 2, colour: COLOURS.tearMagenta, alpha: 0.9, what: "shard" });
      }
    }

    // It snaps shut: a flash, a ring flung out, and then the scar.
    if (sealed >= 0) {
      if (sealed < 0.8) items.points.push({ at: [at[0], at[1], 3], size: 30 + 200 * easeOut(sealed / 0.3), shape: 2, colour: COLOURS.tearRim, alpha: 1 - sealed / 0.8, what: "tear" });
      if (sealed < 1.2) glowRing(items, at, length * 1.2 * easeOut(sealed / 1.2), 4, 0.8 * (1 - sealed / 1.2), { colour: COLOURS.tearRim, glow: COLOURS.tearMagenta, what: "tear" });
      if (sealed < TEAR.scarFor) {
        const left = 1 - sealed / TEAR.scarFor;
        const flicker = 0.7 + 0.3 * flick("scar");
        const line = spineOf(1);
        items.ribbons.push({ points: line, width: 8, colour: COLOURS.tearGlow, from: 0.3 * left, to: 0.3 * left, what: "scar" });
        items.ribbons.push({ points: line, width: 2.2, colour: COLOURS.scar, from: 0.85 * left * flicker, to: 0.85 * left * flicker, what: "scar" });
        for (let spark = 0; spark < 6; spark += 1) {
          if (chance(plan.id, entry.index * 1000 + spark, `spark${beat}`) < 0.7) continue;
          const where = onSpine(spine, (key(spark, "sparkAlong") - 0.5) * 1.8).place;
          items.points.push({ at: [where[0], where[1], 2], size: 5, shape: 2, colour: COLOURS.tearMagenta, alpha: left, what: "scar" });
        }
      }
    }

    // What breaks out onto the screen: it cracks as it rips and heals after it seals; it gapes with the rift; it glitches and shakes.
    screen.crack = sealed < 0 ? easeOut(opened / 0.3) : 1 - clamp(sealed / TEAR.heals, 0, 1);
    screen.gape = sealed < 0 ? clamp(gaping, 0, 1.12) : 0;
    screen.glitch = opened < 0.6
      ? 1 - (opened / 0.6) * 0.6
      : shut < 0
        ? 0.15 + (flick("spike") > 0.85 ? 0.6 : 0)
        : sealed < 0
          ? 0.9
          : sealed < 0.4 ? 0.7 * (1 - sealed / 0.4) : 0;
    screen.shake = opened < 0.7 ? 1 - opened / 0.7 : sealed >= 0 && sealed < 0.5 ? 0.8 * (1 - sealed / 0.5) : 0;
    if (screen.crack > 0.001 || screen.gape > 0.001 || screen.glitch > 0.001 || screen.shake > 0.001) items.screen.push(screen);
  }
  return items;
};

// The rift itself, gaping `gape` km at its widest, `share` of its length open:
// a violet glow, the black void, the haze and the drifting stars in it, its
// white-hot lips (doubled in red and cyan when it glitches) and the arcs that leap across it.
const drawRift = (items, plan, entry, spine, axis, gape, share, since, flick, px) => {
  const open = spine.filter((point) => Math.abs(point.along) <= share + 1e-9);
  for (const point of open) {
    const wide = gape * point.wide;
    if (wide <= 0.001) continue;
    items.discs.push({ centre: point.place, km: wide * 1.8 + gape * 0.3, colour: COLOURS.tearGlow, alpha: 0.07 });
  }
  for (const point of open) {
    const wide = gape * point.wide;
    if (wide <= 0.001) continue;
    items.discs.push({ centre: point.place, km: wide, colour: COLOURS.void, alpha: 0.97 });
  }
  // The haze of the void, and its stars, drifting slowly the way it lies: another space, behind the map.
  for (let haze = 0; haze < 3; haze += 1) {
    const there = onSpine(spine, (haze - 1) * 0.45 * share).place;
    items.points.push({ at: [there[0], there[1], 2], size: 18 + 10 * haze, shape: 0, colour: COLOURS.nebula, alpha: 0.35 * Math.min(1, gape / 2), what: "void" });
  }
  for (let star = 0; star < TEAR.stars; star += 1) {
    const key = (what) => chance(plan.id, entry.index * 1000 + star, what);
    const along = ((((key("starAlong") + since * 0.03) % 1) + 1) % 1 - 0.5) * 1.8 * share;
    const on = onSpine(spine, along);
    const where = placeFrom(on.place, axis + 90, (key("starAside") - 0.5) * 1.4 * gape * on.wide);
    const twinkle = 0.55 + 0.45 * Math.sin(since * (3 + 5 * key("starBeat")) + star);
    items.points.push({ at: [where[0], where[1], 2], size: 2 + 3 * key("starSize"), shape: 2, colour: COLOURS.star, alpha: twinkle * Math.min(1, on.wide * 1.5), what: "star" });
  }
  // Its lips: a magenta glow, a white-hot edge; and on a glitch, doubled in red and cyan.
  const glitching = flick("lips") > 0.5;
  for (const side of [1, -1]) {
    const lip = tearLip(spine, axis, gape, side, 0, share);
    items.ribbons.push({ points: lip, width: 9, colour: COLOURS.tearMagenta, from: 0.45, to: 0.45, what: "rift" });
    items.ribbons.push({ points: lip, width: 2.4, colour: COLOURS.tearRim, from: 0.95, to: 0.95, what: "rift" });
    if (glitching) {
      items.ribbons.push({ points: tearLip(spine, axis, gape, side, px(4), share), width: 1.6, colour: COLOURS.tearRed, from: 0.45, to: 0.45, what: "glitch" });
      items.ribbons.push({ points: tearLip(spine, axis, gape, side, -px(4), share), width: 1.6, colour: COLOURS.tearCyan, from: 0.45, to: 0.45, what: "glitch" });
    }
  }
  // Arcs leaping from lip to lip.
  for (let arc = 0; arc < TEAR.arcs; arc += 1) {
    if (flick(`arc${arc}`) < 0.55) continue;
    const from = (chance(plan.id, entry.index * 1000 + arc, `arcAlong${Math.floor(since * 20)}`) - 0.5) * 1.4 * share;
    const points = [];
    for (let step = 0; step <= 6; step += 1) {
      const part = step / 6;
      const on = onSpine(spine, from + 0.12 * part);
      const jitter = (chance(plan.id, entry.index * 1000 + arc * 10 + step, `arcJag${Math.floor(since * 20)}`) - 0.5) * 0.5;
      const where = placeFrom(on.place, axis + 90, (part * 2 - 1 + jitter) * gape * on.wide * 1.05);
      points.push([where[0], where[1], 2]);
    }
    items.ribbons.push({ points, width: 1.5, colour: COLOURS.tearRim, from: 0.85, to: 0.85, what: "arc" });
  }
};

// How long a plan takes to play, in seconds.
export const strikeLasts = (plan) => (plan ? plan.lasts : 0);
