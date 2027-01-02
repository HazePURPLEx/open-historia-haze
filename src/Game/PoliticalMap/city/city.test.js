import assert from "node:assert/strict";
import test from "node:test";
import { placeOf, scaleOfZoom } from "../geometry.js";
import { inCity, atHis, livesIn, notInCity } from "../places/inTown.js";
import { withHimBack } from "../../../runtime/goOnEarth.js";
import { withWorkAt } from "../../../runtime/placeProperty.js";
import { withHimAt } from "../../../runtime/townPlaces.js";
import { CITIES, cityAt, cityNear, INTO_ZOOM, leanAt, OUT_ZOOM } from "./cities.js";

const DATE = "2016-03-01", LONDON = CITIES[0], view = (lng, lat, zoom) => { const [x, y] = placeOf(lng, lat); return { x, y, k: scaleOfZoom(zoom) }; };
const world = () => ({ character: { possessions: [{ id: "room", name: "A room", category: "Properties", home: true, location: "London" }, { id: "flat", name: "A flat", category: "Properties", location: "London" }], jobs: [{ id: "j", name: "Mason Books", role: "Bookseller", status: "working" }, { id: "old", name: "The mill", role: "Hand", status: "left" }] }, schedule: {} });

test("the map becomes London only over it and near enough, and goes back a little further out than it came", () => {
  assert.equal(cityAt(view(LONDON.lng, LONDON.lat, INTO_ZOOM))?.id, "london");
  assert.equal(cityAt(view(LONDON.lng, LONDON.lat, INTO_ZOOM - 0.1)), null);
  assert.equal(cityNear(view(LONDON.lng, LONDON.lat, 11))?.id, "london", "made ready before he is there");
  assert.equal(cityAt(view(-0.055, 51.545, 15))?.id, "london"); assert.equal(cityAt(view(-1.257, 51.752, 15)), null, "Oxford stays as it is"); assert.equal(cityAt(view(2.35, 48.86, 15)), null);
  assert.ok(OUT_ZOOM < INTO_ZOOM);
});
test("he leans over more the nearer he is, without a jump, and looks straight down where the flat map takes over", () => {
  assert.equal(leanAt(OUT_ZOOM), 0); assert.equal(leanAt(5), 0); assert.equal(leanAt(20), leanAt(15.5));
  for (let zoom = 11; zoom < 18; zoom += 0.05) { const by = leanAt(zoom + 0.05) - leanAt(zoom); assert.ok(by >= 0 && by < 2.5, String(zoom)); }
});
test("a city's places are its own wherever he is, and how far only where that is known", () => {
  const one = (name, lng, lat) => { const [x, y] = placeOf(lng, lat); return { name, x, y }; }, places = [one("Far", -0.2, 51.5), one("Near", -0.056, 51.5455)];
  const got = inCity(places, LONDON, { lng: -0.0553, lat: 51.545 });
  assert.equal(got.town, "London"); assert.deepEqual(got.list.map(({ name }) => name), ["Near", "Far"]);
  assert.ok(inCity(places, LONDON, null).list.every((place) => !("far" in place)));
});
test("his homes and his work wait for a place, and his work is put where he presses", () => {
  const at = world(), waiting = [{ kind: "home", id: "room", name: "A room" }, { kind: "vehicle", id: "car", name: "A car" }];
  assert.deepEqual(notInCity(at, { waiting }).map(({ kind, id }) => [kind, id]), [["home", "room"], ["job", "j"]]);
  assert.equal(notInCity(at, { things: [{ kind: "job", id: "j", spot: false }] }).length, 1, "the middle of the town is not where it is");
  assert.equal(notInCity(at, { things: [{ kind: "job", id: "j", spot: true }] }).length, 0);
  const put = withWorkAt(at, "j", { lng: -0.06, lat: 51.54 }), again = withWorkAt(put, "j", { lng: -0.07, lat: 51.55 });
  assert.deepEqual(put.character.places.map(({ name, lng, lat }) => [name, lng, lat]), [["Mason Books", -0.06, 51.54]]);
  assert.deepEqual(again.character.places.map(({ id, lng }) => [id, lng]), [[put.character.places[0].id, -0.07]], "moved, and not there twice");
  assert.equal(withWorkAt(at, "nothing", { lng: 1, lat: 1 }), at);
});
test("at work he is there for the day, and goes home from it", () => {
  const at = world(), work = { kind: "job", id: "j", name: "Mason Books", lng: -0.06, lat: 51.54 }, home = { kind: "home", id: "room", name: "A room", lng: -0.05, lat: 51.545, lives: livesIn(at, "room") }, near = { lng: -0.05, lat: 51.545 };
  assert.equal(home.lives, true); assert.equal(livesIn(at, "flat"), false);
  assert.deepEqual(atHis(at, home, "London", near, DATE), { here: true, back: false }); assert.deepEqual(atHis(at, work, "London", near, DATE), { here: false, back: false });
  const gone = withHimAt(at, work, { town: "London", stay: 1 }, { date: DATE }).world;
  assert.deepEqual(atHis(gone, work, "London", near, DATE), { here: true, back: true }); assert.equal(atHis(gone, home, "London", near, DATE).here, false);
  assert.equal(atHis(withHimBack(gone).world, home, "London", near, DATE).here, true);
});
