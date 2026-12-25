// Who knows how he looks, by text (R-1, step 2; phoneTexts.js knowsHisLooks).
import test from "node:test";
import assert from "node:assert/strict";
import { datingLikesLine, groupLooksLine, hisLooksLine, withText } from "./phoneTexts.js";

const character = { looks: 9, appearance: { height: 188, build: "lean", hairColour: "", eyes: "" } };
const day = { date: "2016-02-06" };
const world = (extra = {}) => ({ character, circle: { people: [
  { name: "Harriet Penrose", group: "people", where: "Seen on the Thames" },
  { name: "Clemency Ashworth", group: "people", met: "Fennick's", born: "1988-04-02" },
  { name: "Callum", group: "friend" },
  { name: "Teddy Finch", group: "friend", born: "2003-02-03" },
] }, ...extra });
const sent = (photo) => withText(undefined, { author: "Harriet Penrose" }, { from: "player", text: "Me, on the bridge", date: "2016-02-06", round: 9, ...(photo ? { photo: true } : {}) });

test("whoever has met him knows how he looks; a stranger is told nothing", () => {
  assert.match(hisLooksLine(world(), "Clemency Ashworth", day), /188 cm, lean\. Good-looking: 9 out of 10/);
  assert.ok(hisLooksLine(world(), "Callum"));
  for (const name of ["Harriet Penrose", "Nobody He Knows"]) assert.equal(hisLooksLine(world(), name), "");
  assert.ok(hisLooksLine(world(), "Callum").length < 150);
});
test("a photo he sends, or a match, shows her", () => {
  assert.equal(hisLooksLine(world({ phone: sent(false) }), "Harriet Penrose"), "");
  assert.ok(hisLooksLine(world({ phone: sent(true) }), "Harriet Penrose"));
  const phone = { dating: { profiles: [{ id: "d1", name: "Harriet Penrose", age: 24, seen: "liked", likes: true }] } };
  assert.match(hisLooksLine(world({ phone }), "Harriet Penrose"), /9 out of 10/);
});
test("a group is told once, with who has seen him where not all have", () => {
  assert.match(groupLooksLine(world(), ["Callum", "Harriet Penrose"]), /Only Callum has seen him/);
  assert.doesNotMatch(groupLooksLine(world(), ["Callum", "Clemency Ashworth"]), /Only/);
  assert.equal(groupLooksLine(world(), ["Harriet Penrose"]), "");
});
test("nothing set, nothing told; the dating app goes by his mark once he has given one", () => {
  const bare = world({ character: {} });
  assert.equal(hisLooksLine(bare, "Callum") + groupLooksLine(bare, ["Callum"]), "");
  assert.match(datingLikesLine(bare), /one in three/);
  assert.match(datingLikesLine(world()), /9 out of 10/);
});
test("nobody under 18 is told how he looks, and his mark goes only to somebody known to be a grown-up", () => {
  assert.equal(hisLooksLine(world(), "Teddy Finch", day), "");
  assert.equal(groupLooksLine(world(), ["Clemency Ashworth", "Teddy Finch"], day), "");
  // (Callum's age is on no record: his height and build, never the mark.)
  assert.match(hisLooksLine(world(), "Callum", day), /188 cm/); assert.doesNotMatch(hisLooksLine(world(), "Callum", day) + groupLooksLine(world(), ["Clemency Ashworth", "Callum"], day), /out of 10/);
  assert.match(groupLooksLine(world(), ["Clemency Ashworth"], day), /9 out of 10/);
});
