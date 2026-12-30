/*! Open Historia — tests of the space ports of the Earth, and of the land round one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { nearestPort, portsOn, standsAt } from "./list.js";
import { createPlain, landAt } from "./plain.js";

const DAY = "2030-03-01", world = ({ site = null, port = null, gone = {}, found = [] } = {}) => ({ hisSpace: { on: DAY, ...(site ? { site: { own: true, since: DAY, ...site } } : {}), age: { on: DAY, gone, tree: { found: found.map((name) => ({ name, on: "2029-01-01" })) }, ...(port ? { port: { country: "Portugal", since: DAY, ...port } } : {}) } } });
const REAL = ["Cape Canaveral", "Kourou", "Andøya", "Baikonur"], names = (its) => portsOn(its, DAY).map((one) => one.name), LISBON = { name: "Lisbon", lng: -9.14, lat: 38.7 };

test("everybody can land at the four real ones, and his own comes first", () => {
  assert.deepEqual(names(world()), REAL); assert.deepEqual(names({}), REAL); const [own] = portsOn(world({ port: LISBON }), DAY); assert.equal(own.name, "Lisbon"); assert.equal(own.under, "Your space port"); assert.ok(own.port); assert.deepEqual(names(world({ port: LISBON })), ["Lisbon", ...REAL]);
});
test("his launch site is a port of its own, or is that one of the four that it stands at", () => {
  const far = portsOn(world({ site: { name: "Sutherland", lng: -4.51, lat: 58.51 } }), DAY); assert.equal(far.length, 5); assert.equal(far[4].under, "Your launch site"); assert.equal(far[4].launch, "burns"); assert.equal(portsOn(world({ site: { name: "Sutherland", lng: -4.51, lat: 58.51 }, found: ["Rocketry", "Reusable Rockets"] }), DAY)[4].launch, "lands");
  const same = portsOn(world({ site: { name: "Kourou", lng: -52.77, lat: 5.24 } }), DAY); assert.deepEqual(same.map((one) => one.name), REAL); assert.equal(same[1].under, "Your launch site"); assert.ok(same[1].launch && same[1].sea);
});
test("where the Earth is gone there are none", () => assert.deepEqual(portsOn(world({ port: LISBON, gone: { earth: "2029-05-01" } }), DAY), []));
test("a ship left on open ground stands in the nearest one, over the edge of the map as well", () => {
  const ports = portsOn(world(), DAY); assert.equal(nearestPort(ports, { lng: 2, lat: 51 }).name, "Andøya"); assert.equal(nearestPort(ports, { lng: -100, lat: 40 }).name, "Cape Canaveral"); assert.equal(nearestPort(ports, { lng: -179, lat: 5 }).name, "Cape Canaveral"); assert.equal(nearestPort([], { lng: 0, lat: 0 }), null);
});
test("his ship stands on the field of each, some hundred metres from its middle", () => { for (const port of portsOn(world({ port: LISBON, site: { name: "Sutherland", lng: -4.51, lat: 58.51 } }), DAY)) { const at = standsAt(port), off = Math.hypot((at.lng - port.lng) * Math.cos((port.lat * Math.PI) / 180), at.lat - port.lat) * 111195; assert.ok(off > 120 && off < 320, `${port.name} ${off}`); } });
test("the land round a port is level on its field, dry inland, and has the sea where it lies", () => {
  const RADIUS = 6371000, base = { w: 4, h: 2, data: new Uint8ClampedArray(32).fill(120) }, spot = ({ lng, lat }) => { const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
  for (const { name, lng, lat, sea, port } of portsOn(world(), DAY)) {
    const plain = createPlain({ radius: RADIUS, look: { sea: [0, 0, 0] }, plain: { port: { lng, lat, ...port }, sea, land: landAt(base, { lng, lat }) } }), at = (way, off) => { const { high, water } = plain.at(...spot({ lng: lng + (Math.sin(way) * off) / 111195 / Math.cos((lat * Math.PI) / 180), lat: lat + (Math.cos(way) * off) / 111195 }), 30); return { high, water }; };
    const field = at(0, 60).high; for (let k = 0; k < 8; k += 1) assert.ok(Math.abs(at(k, 60).high - field) < 0.5, `${name} is level`);
    const wet = (way, off) => { const { high, water } = at(way, off); return water > high; }; if (sea) { const way = (sea.way * Math.PI) / 180; assert.ok(wet(way, sea.off + 2500), `${name}: the sea is there`); assert.ok(!wet(way + Math.PI, 4000), `${name}: land behind it`); } else for (let k = 0; k < 8; k += 1) assert.ok(!wet(k * 0.8, 9000), `${name} is dry`);
  }
});
