// Run: node --test src/runtime/reachedHer.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { reachedHer } from "./reachedHer.js";
import { newScene, withSceneBeat } from "./scene.js";

const night = ({ came = ["Him"], protection = "none", names = ["Mia Torres"] } = {}) => ({ ...withSceneBeat(newScene({ with: names, place: "home", date: "2016-03-01" }), { text: "They lie close.", came, acts: [] }), protection });
const home = (more = {}, settings = { begins: "let" }) => ({ girlfriends: [{ name: "Mia Torres", age: 28 }], profiles: [{ name: "Mia Torres", age: 28 }], settings, ...more });

test("the cells are shown where he finished, nothing was used and there could be an egg to reach", () => {
  assert.match(reachedHer(home(), night()).line, /^One has reached her\. Whether it takes, you'll find out\.$/);
  assert.equal(reachedHer(home(), night({ came: [] })), null, "he didn't finish");
  assert.equal(reachedHer(home(), night({ protection: "used" })), null, "something was used");
  assert.equal(reachedHer(home({ profiles: [{ name: "Mia Torres", age: 28, control: "yes" }] }), night()), null, "birth control: no egg");
  assert.equal(reachedHer(home({ pregnancies: [{ mother: "Mia Torres", conceived: "2016-01-01", due: "2016-10-07" }] }), night()), null, "she is carrying already");
  assert.equal(reachedHer(home(), null), null);
});

test("the line is honest where his own setting means nothing can come of it", () => {
  assert.match(reachedHer(home({}, {}), night()).line, /set to Never, so nothing will come of it/);
  assert.match(reachedHer(home({}, { begins: "trying" }), night()).line, /only begin when you're trying/);
});

test("nobody the records say is under 18, whatever else is so", () => {
  const h = home({ girlfriends: [{ name: "Mia Torres", age: 17 }], profiles: [{ name: "Mia Torres", age: 17 }] });
  assert.equal(reachedHer(h, night()), null);
});

test("with more than one, no name is given away", () => {
  const h = home({ girlfriends: [{ name: "Mia Torres", age: 28 }, { name: "Sara Hill", age: 30 }] });
  assert.match(reachedHer(h, night({ names: ["Mia Torres", "Sara Hill"] })).line, /reached one of them/);
});
