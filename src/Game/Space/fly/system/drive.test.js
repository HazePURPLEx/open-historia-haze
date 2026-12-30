import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { AU_KM, daysAcross, daysByHand, planetAt } from "../../../../runtime/space/orbits.js";
import { createFlight, KM, nearest, step } from "../flight.js";
import { ruleNumber } from "../../../../runtime/rules/numbers.js";
import { createDrive, dialsOf, keepsPace } from "./drive.js";
import { AU, createWorlds, sunOverEarth } from "./worlds.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), STILL = { x: 0, y: 0, aim: { from: V(), way: V(0, 0, -1) }, muzzles: [V()] };
const begun = (more = {}) => { const drive = createDrive({ date: "2016-05-12", ...more }), state = createFlight({ at: [0, 400, 1300], ahead: [1, 0, 0], balls: drive.balls }), shift = (turn, by) => { state.at.applyQuaternion(turn).add(by); state.turn.premultiply(turn); state.way.applyQuaternion(turn); }; return { drive, state, shift }; };
const pointAt = (state, at) => state.turn.setFromRotationMatrix(new THREE.Matrix4().lookAt(state.at, at, V(0, 1, 0)));
// Round the world he is by, if that is in the way.
const steer = (state, balls, goal) => { const { ball } = nearest(state, state.at); if (ball === goal) return goal.at; const way = goal.at.clone().sub(state.at).normalize(), to = ball.at.clone().sub(state.at), on = to.dot(way), by = way.clone().multiplyScalar(on).sub(to); return on > 0 && by.length() < ball.r * 1.5 + 200 ? ball.at.clone().addScaledVector(by.normalize(), ball.r * 2.2).addScaledVector(to.normalize(), on < ball.r * 1.8 ? ball.r * -2 : 0) : goal.at; };
// Flies to a world by keeping his ship pointed at it. Gives how many seconds it took.
const flyTo = ({ drive, state, shift }, key) => { const goal = drive.balls.find(({ one }) => one.key === key); drive.start(); for (let n = 0; n < 60 * 120; n += 1) { pointAt(state, steer(state, drive.balls, goal)); drive.step(1 / 60, state, shift); step(state, STILL, 1 / 60); if (!drive.on) return n / 60; } return null; };

test("every world stands as far from the Sun, and is as large, as it really is", () => {
  const { by } = createWorlds("2016-05-12"); assert.ok(Math.abs(by.mars.at.length() / AU - planetAt("mars", "2016-05-12").r) < 1e-6); assert.ok(Math.abs(by.moon.at.distanceTo(by.earth.at) * KM - 384400) < 1); assert.ok(Math.abs(by.jupiter.r * KM - 69911) < 1); assert.ok(Math.abs(AU * KM - AU_KM) < 1);
});
test("the Earth has its noon where it is noon, and the Moon always shows it the same side", () => {
  const worlds = createWorlds("2016-06-21"); for (const [part, lng] of [[0.5, 0], [0.75, -90], [0.25, 90]]) { worlds.at(part); const { earth, moon } = worlds.by, sun = earth.at.clone().negate().applyQuaternion(earth.turn.clone().invert()), its = (Math.atan2(sun.x, sun.z) * 180) / Math.PI; assert.ok(Math.abs(its - lng) < 0.5, `${part}: ${its}`); assert.ok(Math.abs((Math.asin(sun.y / sun.length()) * 180) / Math.PI - 23.4) < 0.3); assert.ok(sun.normalize().distanceTo(sunOverEarth("2016-06-21", part)) < 1e-3); const side = earth.at.clone().sub(moon.at).applyQuaternion(moon.turn.clone().invert()); assert.ok(Math.abs(Math.atan2(side.x, side.z)) < 0.01); }
});
test("he flies himself from the Earth to the Moon, Mars, Jupiter and Saturn in one go, and is slowed down by each", () => {
  const one = begun(); for (const key of ["moon", "mars", "jupiter", "callisto", "saturn"]) { const took = flyTo(one, key); assert.ok(took && took < 45, `${key}: ${took}`); const { ball, high } = nearest(one.state, one.state.at); assert.equal(ball.one.key, key); assert.ok(high > ball.low && high < Math.max(400, ball.r * 1.2), `${key}: ${high}`); assert.equal(one.drive.came, ball.name); for (let n = 0; n < 120; n += 1) { one.drive.step(1 / 60, one.state, one.shift); step(one.state, STILL, 1 / 60); } assert.equal(one.drive.quick, 0); assert.equal(one.drive.anchor, ball); assert.ok(one.state.at.length() < 60000); }
});
test("a way takes as many days as his engine takes for it", () => {
  const way = begun(), from = way.drive.days, far = () => way.drive.balls.find(({ one }) => one.key === "mars").at.distanceTo(way.state.at) * KM, days = daysAcross("torch", far()); flyTo(way, "mars"); const went = way.drive.days - from; assert.ok(Math.abs(went - days) < 0.5, `${went} for ${days}`);
  const door = begun({ across: () => 0 }); flyTo(door, "mars"); assert.ok(door.drive.days - 0.5 < 0.05);
});
test("he stops anywhere between the worlds, and stays over the same ground near one", () => {
  const one = begun(), mars = one.drive.balls.find(({ one: its }) => its.key === "mars"); one.drive.start(); for (let n = 0; n < 60 * 9; n += 1) { pointAt(one.state, steer(one.state, one.drive.balls, mars)); one.drive.step(1 / 60, one.state, one.shift); } assert.ok(one.drive.quick > AU * 0.01); one.drive.stop(); for (let n = 0; n < 60 * 6; n += 1) one.drive.step(1 / 60, one.state, one.shift); assert.equal(one.drive.quick, 0); assert.ok(one.drive.high > 1e5); assert.equal(one.drive.anchor, null);
  const still = begun(), at = still.state.at.clone(); for (let n = 0; n < 60 * 20; n += 1) still.drive.step(1 / 60, still.state, still.shift); assert.ok(still.state.at.distanceTo(at) < 1e-9);
});
test("the game's own clock holds but in the hyperdrive, and the Sun stands over a city as that clock says", () => {
  let clock = 3.25; const one = begun({ now: () => clock }), mars = one.drive.ballOf("mars"), noon = V(0.2, 0.3, 0.9).normalize(); mars.one.sunOn = (part) => noon.clone().applyAxisAngle(V(0, 1, 0), (0.5 - part) * Math.PI * 2);
  clock = 4.5; one.drive.step(1 / 60, one.state, one.shift); assert.equal(one.drive.days, 4.5); one.drive.put(mars); assert.equal(one.drive.anchor, mars); one.state.at.copy(noon).multiplyScalar(mars.r * 1.2); one.drive.stay(one.state.at); assert.ok(mars.at.length() < 1e-9 && one.drive.sun.angleTo(noon) < 0.01);
  clock = 4.75; one.drive.stay(one.state.at); assert.ok(Math.abs(one.drive.sun.angleTo(mars.one.sunOn(0.75))) < 0.01); assert.equal(begun({ without: ["mars", "jupiter"] }).drive.ballOf("callisto"), undefined);
});
test("how fast it goes, and where it turns itself off, go by the numbers of his game", () => {
  const by = (builtInRules) => ({ dials: () => dialsOf((id) => ruleNumber({ builtInRules }, id)) }), usual = begun(), quick = begun(by({ "w-rate": "220" })), slow = begun(by({ "w-most": "10" })), far = begun(by({ "w-stop": "500" })), both = begun(by({ "w-stop": "500", "w-rate": "300" })), near = begun(by({ "w-stop": "", "w-least": "" }));
  const took = flyTo(usual, "mars"); assert.ok(flyTo(quick, "mars") < took); assert.ok(flyTo(slow, "mars") > took); assert.ok(flyTo(far, "mars")); assert.ok(flyTo(both, "mars")); assert.ok(flyTo(near, "mars"));
  for (const one of [usual, far, both, near]) for (let n = 0; n < 180; n += 1) one.drive.step(1 / 60, one.state, one.shift);
  const high = (one) => nearest(one.state, one.state.at).high / usual.drive.ballOf("mars").r; assert.ok(Math.abs(high(usual) - 0.85) < 0.06, high(usual)); assert.ok(Math.abs(high(far) - 5) < 0.3, high(far)); assert.equal(far.drive.anchor?.one.key, "mars"); assert.ok(far.drive.held); assert.ok(Math.abs(high(both) - 5) < 0.5, high(both)); assert.ok(both.drive.held); assert.ok(high(near) > 0 && high(near) < 0.2, high(near));
  assert.ok(flyTo(begun(by(Object.fromEntries(["w-rate", "w-away", "w-most", "w-stop", "w-least"].map((id) => [id, ""])))), "neptune"));
});
test("taken over at full speed it is there when it was to be, and never later than from a standstill", () => {
  const far = (pace) => { let one = null; const across = (km) => keepsPace(daysByHand("torch", km), km, pace.now); one = begun({ part: 0, across }); const { drive } = one, mars = drive.ballOf("mars"); drive.between({ from: drive.ballOf("earth"), to: mars, share: 0.3 }); one.state.at.set(0, 0, 0); pace.now = pace.days ? { days: pace.days, km: (mars.at.length() - mars.r) * mars.km } : null; assert.ok(flyTo(one, "mars")); return drive.days; };
  const rest = far({}); assert.ok(rest > 1.5, `${rest}`); assert.ok(Math.abs(far({ days: rest / 2 }) - rest / 2) < 0.1); assert.ok(Math.abs(far({ days: rest * 5 }) - rest) < 0.1); assert.equal(keepsPace(7, 1e8, null), 7);
});
test("a world he points at nearly enough draws him onto it, any ship can still turn away from it, and without that he flies past", () => {
  const flown = (rules, off, input = STILL, to = "mars", ship = "bastion") => {
    const one = begun({ dials: () => dialsOf((id) => ruleNumber({ builtInRules: rules }, id)) }), { drive } = one, goal = drive.ballOf(to); drive.between({ from: drive.ballOf("earth"), to: goal, share: 0.2 }); const state = createFlight({ ship, at: [0, 0, 0], ahead: goal.at.toArray(), balls: drive.balls });
    const shift = (turn, by) => { state.at.applyQuaternion(turn).add(by); state.turn.premultiply(turn); state.way.applyQuaternion(turn); }; state.turn.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), (off * Math.PI) / 180)); drive.start();
    for (let n = 0; n < 60 * 40 && drive.on; n += 1) { drive.step(1 / 60, state, shift); step(state, input, 1 / 60); } return drive.came;
  };
  assert.equal(flown({}, 5), "Mars"); for (const off of [-3, -1, 0.05, 1, 3]) assert.equal(flown({}, off, STILL, "jupiter"), "Jupiter"); assert.notEqual(flown({ "w-pull": "" }, 5), "Mars"); assert.notEqual(flown({ "w-pull": "0" }, 5), "Mars"); assert.notEqual(flown({}, 5, { ...STILL, x: 1 }), "Mars"); assert.notEqual(flown({}, 20), "Mars");
});
test("one he sits down in on its way begins where it has come to, and goes on from there", () => {
  const one = begun(), { drive, state } = one, ball = (key) => drive.ballOf(key), way = drive.between({ from: ball("earth"), to: ball("mars"), share: 0.5 }); state.at.set(0, 0, 0); const far = ball("mars").at.length(), whole = ball("mars").one.at.distanceTo(ball("earth").one.at); assert.ok(Math.abs(far / whole - 0.5) < 1e-6); assert.ok(way.distanceTo(ball("mars").at.clone().normalize()) < 1e-9);
  for (let n = 0; n < 60; n += 1) { drive.step(1 / 60, state, one.shift); step(state, STILL, 1 / 60); } assert.equal(drive.anchor, null); assert.ok(Math.abs(ball("mars").at.distanceTo(state.at) / far - 1) < 1e-3); const took = flyTo(one, "mars"); assert.ok(took && took < 45, `${took}`); assert.equal(drive.came, "Mars");
  // (At either end he is still, or already, a good way off from the world, and by none.)
  for (const share of [0, 1]) { const at = begun(); at.drive.between({ from: at.drive.ballOf("earth"), to: at.drive.ballOf("moon"), share }); at.state.at.set(0, 0, 0); at.drive.step(1 / 60, at.state, at.shift); assert.equal(at.drive.anchor, null); assert.ok(at.drive.high > 1000); }
});
