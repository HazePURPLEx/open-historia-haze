import test from "node:test"; import assert from "node:assert/strict"; import { anybodies, anybody } from "./anybody.js"; import * as N from "./names.js";
const names = Array.from({ length: 400 }, (_, i) => `Somebody ${i}`), has = (rows, k) => rows.some((r) => r.key === k);
test("the same name is the same person, however it is spaced or written", () => { for (const w of ["her", "him"]) { assert.deepEqual(anybody(w, "Ana Lopez"), anybody(w, "  ana   LOPEZ ")); assert.notDeepEqual(anybody(w, "Ana Lopez"), anybody(w, "Ana Lopes")); } for (const n of ["", null, undefined, "李伟", "🙂"]) assert.ok(anybody("her", n).look.hair); });
test("everything chosen is there to choose, in its bounds, and everybody is a grown-up with clothes on", () => {
  for (const w of ["her", "him"]) for (const n of names) {
    const { shape, look } = anybody(w, n); for (const [k, v] of Object.entries(shape)) { const s = N.shapesOf(w).find((x) => x.key === k); assert.ok(s && v >= s.min && v <= s.max, `${k} ${v}`); } assert.ok(shape.age >= 21 && shape.age <= 60); assert.ok(w === "her" ? shape.height >= 153 && shape.height <= 181 : shape.height >= 166 && shape.height <= 194);
    for (const [k, v] of Object.entries(look.wear)) assert.ok(has(N.WARDROBE[w][k], v), `${k} ${v}`); assert.ok(look.wear.under !== "none" && (look.wear.onepiece !== "none" || (look.wear.top !== "none" && look.wear.bottom !== "none"))); for (const v of Object.values(look.colours)) assert.ok(has(N.COLOURS, v));
    assert.ok(has(N.WARDROBE[w].hair, look.hair) && has(N.HAIR_COLOURS, look.hairColour) && has(N.SKINS, look.skin) && has(N.EYE_COLOURS, look.eyes) && has(N.HEADS[w], look.face ?? "")); assert.notEqual(look.eyes, "crimson");
  }
});
test("most are in their twenties and thirties; a known age is theirs, and changes nobody's face; nobody is made under age", () => {
  const ages = names.map((n) => anybody("her", n).shape.age); assert.ok(ages.filter((a) => a <= 38).length > 320); assert.ok(Math.max(...ages) > 48); const a = anybody("her", "Ana"), b = anybody("her", "Ana", { age: 46 }); assert.equal(b.shape.age, 46); assert.equal(b.look.face, a.look.face); assert.equal(b.look.hair, a.look.hair);
  for (const age of [17, 5, NaN, "9", null]) assert.deepEqual(anybody("her", "Ana", { age }), a); assert.equal(anybodies("her", ["Ana"], () => 46)[0].shape.age, 46);
});
test("they differ: every face, every hairstyle and every skin is somebody's, and next to nobody shares both face and hair", () => {
  for (const w of ["her", "him"]) { const all = names.map((n) => anybody(w, n).look), of = (f) => new Set(all.map(f)).size; assert.equal(of((l) => l.face ?? ""), N.HEADS[w].filter((h) => !h.unsaid).length); assert.ok(of((l) => l.hair) >= N.WARDROBE[w].hair.length - 1); assert.equal(of((l) => l.skin), N.SKINS.length); assert.equal(new Set(names.map((n) => JSON.stringify(anybody(w, n)))).size, names.length); }
});
test("people seen together never have the same look", () => { for (let i = 0; i < 390; i += 5) { const l = anybodies("her", names.slice(i, i + 5)).map(({ look }) => `${look.face ?? ""}|${look.hair}`); assert.equal(new Set(l).size, 5); } const twice = anybodies("her", ["Ana", "Ana"]); assert.notDeepEqual(twice[0], twice[1]); assert.deepEqual(twice[0], anybody("her", "Ana")); });
