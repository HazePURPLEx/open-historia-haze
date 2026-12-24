import test from "node:test";
import assert from "node:assert/strict";
import { IMPACTS, SIZE_MOVES, impactOf, inchesOf, sizeText, takesOf, withAllOf } from "./sizeImpact.js";
import { beatFromAnswer, newScene, withSceneBeat } from "./scene.js";
import { withSceneLeft } from "./sceneHer.js";
import { normalizeHousehold } from "./household.js";

const home = (ease, extra = {}) => normalizeHousehold({ bedroom: { body: "Big.", inches: 8 }, profiles: [{ name: "Daisy Holt", ease, ...extra }] });

test("she takes more of him the more used to him she is, to the whole of him, dated once", () => {
  const of = (ease) => takesOf({ ease });
  assert.ok(of(5) < of(40) && of(40) < of(80) && of(80) < 100 && of(85) === 100);
  assert.equal(inchesOf({ ease: 85 }, 8), 8);
  assert.equal(inchesOf({ ease: 30 }, 8), 4.5);
  assert.equal(inchesOf({ ease: 30 }, 0), null);
  assert.equal(withAllOf({ ease: 90 }, "2016-03-01").allOf, "2016-03-01");
  assert.equal(withAllOf({ ease: 90, allOf: "2016-01-01" }, "2016-03-01").allOf, "2016-01-01");
  const left = withSceneLeft({ household: home(90) }, { with: ["Daisy Holt"], started: "2016-03-01", beats: [] }, [], { happened: true });
  assert.equal(left.household.profiles[0].allOf, "2016-03-01");
  // (A guide to how much of him she is used to, written to respect how she responds now: 2026-12-19. The first
  // time she took all of him is still dated on her profile, above.)
  assert.match(sizeText({ with: ["Daisy Holt"] }, home(90), null), /Daisy Holt – established comfort guide only: all of him\./);
  assert.match(sizeText({ with: ["Daisy Holt"] }, home(30), null), /most of him|about half of him/);
});

test("one thing about his size a beat, fitting what they do, never the same twice a night, and none without his body", () => {
  let scene = newScene({ with: ["Daisy Holt"], date: "2016-03-01" });
  assert.equal(impactOf(scene, home(60)), null, "nothing before anything has begun");
  const seen = [];
  for (let n = 0; n < 24; n += 1) {
    const impact = impactOf(scene, home(60), { asked: n % 2 ? "Doggy" : "Cowgirl" });
    if (impact) { seen.push(impact.id); assert.ok(sizeText(scene, home(60), impact).includes(impact.line)); }
    scene = withSceneBeat(scene, beatFromAnswer(scene, { text: "x", acts: [n % 2 ? "Doggy" : "Cowgirl"], choices: [] }, { impact: impact?.id || "" }));
  }
  assert.ok(seen.length >= 8, `${seen.length}`);
  assert.equal(new Set(seen).size, seen.length);
  assert.ok(!seen.includes("jaw") && !seen.includes("after"), "her mouth is not on him, and he has not finished");
  assert.equal(impactOf(scene, normalizeHousehold({})), null);
  assert.equal(sizeText(scene, normalizeHousehold({}), null), "");
  assert.equal(new Set(IMPACTS.map((impact) => impact.id)).size, IMPACTS.length);
  assert.ok(SIZE_MOVES.length >= 6);
});

test("what applies about his size is said for every partner, her limits and wishes first (B-63, 2026-12-23)", () => {
  const world = { circle: { people: [{ id: "p", name: "Daisy Holt", status: "active" }] } };
  const scene = { id: "n", with: ["Daisy Holt"], beats: [{ text: "x", acts: ["Cowgirl"] }, { text: "x", acts: ["Cowgirl"] }] };
  for (const [ease, extra] of [[5, {}], [30, {}], [60, { likes: "being teased" }], [60, { limits: "being watched" }], [90, {}]]) {
    const house = home(ease, extra), shown = [0, 1, 2].map((n) => impactOf({ ...scene, id: `n${n}` }, house, { asked: "Cowgirl" })).filter(Boolean);
    assert.ok(shown.length >= 2, "two beats in three");
    for (const impact of shown) {
      const said = sizeText(scene, house, impact, world), full = IMPACTS.find((entry) => entry.id === impact.id);
      assert.ok(said.includes(impact.line));
      assert.ok(ease >= (full.from ?? 0) && ease <= (full.to ?? 100), "one that fits how used to him she is");
      if (extra.limits) assert.ok(said.indexOf("Respect boundaries – being watched") >= 0 && said.indexOf("being watched") < said.indexOf(impact.line));
    }
  }
  const paused = { ...home(60), personal: [{ id: "p", name: "Daisy Holt", paused: true }] };
  assert.ok(!sizeText(scene, paused, { id: "full", line: "IMPACT" }, world).includes("IMPACT"));
});
