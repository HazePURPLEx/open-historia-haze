import test from "node:test"; import assert from "node:assert/strict"; import { FIRST, STARTING, chosenOn, familiesWith, headed, headsFor, newcomer, newcomers, nobodyYet, suitsHead } from "./newcomer.js"; import { anybody, familyOf } from "./anybody.js"; import { WHOLE_HEADS } from "./heads-list.js"; import { mixOf } from "./mixed.js"; import { SKINS, shapesOf } from "./names.js"; import { anyhead, yearsOf } from "./anyhead.js";
const names = Array.from({ length: 400 }, (_, i) => `Somebody ${i}`), byKey = (k) => WHOLE_HEADS.find((h) => h.key === k), headOf = (p) => byKey(p.look.head), onOf = (p) => p.look.heads?.[p.look.head] || {};
test("everybody without a look, woman or man, begins with one of the whole heads, and the same name is the same person", () => {
  for (const w of ["her", "him"]) for (const n of names) { const p = newcomer(w, n), h = headOf(p); assert.equal(h?.who, w); assert.deepEqual(p, newcomer(w, `  ${n.toUpperCase()} `)); const { mix } = onOf(p); if (mix) assert.deepEqual(mixOf(h.key, mix), mix); }
  for (const w of ["her", "him"]) assert.equal(new Set(names.map((n) => newcomer(w, n).look.head)).size, WHOLE_HEADS.filter((h) => h.who === w && h.family).length, "every head is somebody's");
});
test("the body, hair and clothes are the name's", () => {
  for (const w of ["her", "him"]) for (const n of names.slice(0, 80)) { const was = anybody(w, n), { shape, look } = newcomer(w, n); for (const k of ["hair", "hairColour", "skin"]) assert.equal(look[k], was.look[k]); assert.deepEqual([look.wear, look.colours, shape.height, shape.age, shape.weight], [was.look.wear, was.look.colours, was.shape.height, was.shape.age, was.shape.weight]); for (const [k, v] of Object.entries(shape)) { const s = shapesOf(w).find((x) => x.key === k); assert.ok(v >= s.min && v <= s.max); } }
});
test("the head is of the family that the country on the card gives them", () => { for (const w of ["her", "him"]) for (const from of ["", "JPN", "NGA", "GBR", "IRN"]) for (const n of names.slice(0, 60)) { const h = headOf(newcomer(w, n, { from })), of = familyOf(w, n, { from }); assert.ok(h.family === of || h.also?.[of], `${n}: ${h.name}, ${of}`); } });
test("white men are not all of one face: three heads, a skin that suits them, their own lines and brows, and nothing of a head that doesn't go with them", () => {
  const men = names.slice(0, 200).map((n, i) => newcomer("him", n, { age: 25 + i % 31, family: "white" })), by = {}; for (const p of men) (by[headOf(p).name] ??= []).push(p);
  for (const n of ["Callum", "Mateo", "Arjun"]) assert.ok(by[n].length > 20, `${n}: ${by[n]?.length}`); assert.ok(by.Walter.some((p) => p.shape.age < 56));
  for (const p of men) { const h = headOf(p), on = onOf(p), mix = on.mix ?? {}, full = "man-30-black-1"; if (h.family !== "white") assert.ok(h.also.white.includes(on.skin), h.name); assert.ok(mix.nose !== full && mix.mouth !== full && mix.eyes !== full); if (p.shape.age < 43) assert.ok(!Object.values(mix).includes("man-62-white-1"), "nothing of an old man on a young one"); if (h.name === "Walter" && p.shape.age < 56) assert.ok(mix.mouth && mix.jaw, "no grey beard on a younger man"); assert.ok(on.brows >= 0 && on.brows <= 1 && Object.keys(on.shape).length > 6); for (const [k, v] of Object.entries(on.shape)) assert.ok(v >= -1 && v <= 1, k); }
  assert.ok(new Set(men.map((p) => JSON.stringify(onOf(p).shape))).size > 195);
});
test("and of about their age", () => {
  for (const n of names.slice(0, 200)) { assert.ok(yearsOf(headOf(newcomer("her", n, { age: 25 }))) < 45); assert.ok(yearsOf(headOf(newcomer("him", n, { age: 22 }))) <= 37); const old = headOf(newcomer("her", n, { age: 60, family: "white" })); assert.ok(yearsOf(old) >= 45 && old.family === "white"); }
  assert.ok(yearsOf(headOf(newcomer("him", "A", { age: 61, family: "white" }))) >= 45); for (const age of [5, 17]) assert.ok(newcomer("her", "Ana", { age }).shape.age >= 21);
});
test("a head added later takes only those who go to it: everybody else keeps head, features, skin and eyes", () => {
  const before = Object.fromEntries(["her", "him"].map((w) => [w, names.map((n) => newcomer(w, n))]));
  for (const [w, like] of [["her", "woman-28-thai-1"], ["him", "man-35-white-1"]]) {
    WHOLE_HEADS.push({ ...byKey(like), key: "new-one", name: "New" }); let moved = 0; try { names.forEach((n, i) => { const now = newcomer(w, n); if (now.look.head === "new-one") moved += 1; else assert.deepEqual(now, before[w][i]); }); } finally { WHOLE_HEADS.pop(); } assert.ok(moved > 5 && moved < 200, `${moved}`);
  }
});
test("so the list of heads is only ever added to at its end", () => { assert.equal(WHOLE_HEADS.slice(0, FIRST).map((h) => h.key).join(), "sophie,hazel,woman-30-black-1,man-35-white-1,woman-30-white-1,man-40-south-asian-1,man-30-black-1,woman-28-east-asian-1,woman-27-south-asian-1,woman-27-white-1,woman-28-white-1,woman-30-south-asian-1,woman-30-white-2,woman-55-white-1,woman-28-latina-1,woman-25-black-1,woman-27-middle-eastern-1,woman-25-ginger-1,woman-28-thai-1,woman-25-white-1,woman-25-white-2,woman-25-white-3,woman-50-east-asian-1,woman-50-black-1,woman-27-white-2,woman-28-white-2,woman-26-white-1,woman-28-jewish-1,woman-35-latina-1,woman-27-middle-eastern-2,woman-25-black-2,man-28-latino-1,man-30-east-asian-1,man-62-white-1,woman-28-white-3,man-25-white-1"); });
test("people seen together all differ, also where a family has few heads, and the first of them is as she is alone", () => {
  for (const from of ["", "JPN", "NGA"]) for (const age of [null, 27, 58]) for (let i = 0; i < 100; i += 5) {
    const l = newcomers("her", names.slice(i, i + 5), Object.assign(() => age, { from: () => from })); assert.deepEqual(l[0], newcomer("her", names[i], { age, from })); assert.equal(new Set(l.map(({ look }) => `${look.hair}|${look.hairColour}`)).size, 5); assert.equal(new Set(l.map((p) => JSON.stringify([p.look.head, onOf(p).mix || ""]))).size, 5, `${from} ${age} ${i}`);
    const heads = new Set(l.map((p) => p.look.head)); for (const p of l) if ([...l].filter((q) => q.look.head === p.look.head).length > 1) assert.ok(headsFor("her", "x", { family: headOf(p).family, age: p.shape.age }).every((h) => heads.has(h.key)), "a head twice only where there is no other");
  }
  const twice = newcomers("her", ["Ana", "Ana"]); assert.notDeepEqual(twice[0], twice[1]);
});
test("a chosen eye colour goes on the head, and a chosen skin as the shade of it nearest to that", () => {
  const look = chosenOn({ head: "man-30-black-1", heads: { "man-30-black-1": { mix: { nose: "man-35-white-1" } } } }, { eyes: "green", skin: "ebony" }), on = look.heads["man-30-black-1"]; assert.deepEqual([on.eyes, on.skin, on.mix.nose], ["green", byKey("man-30-black-1").skins.at(-1), "man-35-white-1"]);
  const own = { face: "sharp" }; assert.equal(chosenOn(own, { eyes: "green" }), own); for (const s of SKINS) assert.ok(Array.isArray(familiesWith(s.key)));
});
test("about one man in three from 25 up has a beard, mostly stubble, by his name; one chosen or taken off on his card stays so", () => {
  const men = names.map((n) => newcomer("him", n, { age: 25 + n.length * 7 % 30, family: "african" })), much = men.map((p) => onOf(p).beard ?? 0), some = much.filter(Boolean), of = (a, b) => some.filter((v) => v >= a && v <= b).length;
  assert.ok(some.length > names.length * .26 && some.length < names.length * .41, `${some.length}`); assert.equal(of(.43, .52) + of(.59, .68) + of(.82, 1), some.length); assert.ok(of(.43, .52) > some.length / 2 && of(.59, .68) > of(.82, 1) && of(.82, 1) > 0);
  for (const n of names.slice(0, 200)) { assert.equal(onOf(newcomer("him", n, { age: 22 })).beard, undefined); assert.equal(onOf(newcomer("her", n)).beard, undefined); const old = newcomer("him", n, { age: 62, family: "white" }); if (headOf(old).beard && !onOf(old).mix?.jaw) assert.equal(onOf(old).beard, undefined, "Walter has his own"); }
  // (in company he may have other features, but the same beard)
  for (const p of newcomers("him", names.slice(0, 12), Object.assign(() => 30, { from: () => "NGA" })).entries()) assert.equal(onOf(p[1]).beard, onOf(newcomer("him", names[p[0]], { age: 30, from: "NGA" })).beard);
  const { look } = men[much.findIndex(Boolean)], key = look.head; assert.equal(chosenOn(look, { beard: 0 }).heads[key].beard, undefined); assert.equal(chosenOn(look, { beard: 1 }).heads[key].beard, 1); assert.equal(chosenOn(look, { eyes: "blue" }).heads[key].beard, look.heads[key].beard); assert.ok(!STARTING.him.heads);
});
test("a woman with fair or red hair has brows that go with it, and one with dark hair her head's own", () => { for (const n of names) { const p = newcomer("her", n, { age: 28, family: "white" }), { brows } = onOf(p); if (["ginger", "darkblonde", "honey", "blonde", "platinum"].includes(p.look.hairColour)) assert.ok(brows >= .6 && brows <= .9, n); else assert.equal(brows, undefined, n); } });
test("a head without a family is one person's own: nobody gets it, or a feature of it, by name, by chance or in mixing", () => {
  const own = WHOLE_HEADS.filter((h) => h.name === "Seraphina"); assert.equal(own.length, 1); const { key } = own[0]; assert.ok(!own[0].family && !own[0].mixes);
  for (const n of names) for (const p of [newcomer("her", n), anyhead("her", n), headed("her", { shape: { age: 28 }, look: { skin: "fair" } }, n)]) assert.ok(!JSON.stringify(p.look).includes(key), n);
});
test("the two a scene begins with are his heads too, and so is whoever has no look at all", () => { for (const w of ["him", "her"]) { assert.equal(byKey(STARTING[w].head).who, w); assert.deepEqual(headed(w, { shape: {}, look: {} }).look, STARTING[w]); assert.equal(headOf(headed(w, null, "Ana")).who, w); } assert.ok(nobodyYet(null) && nobodyYet({ look: {} })); for (const p of [{ look: { hair: "bob" } }, { shape: { height: 170 } }]) assert.ok(!nobodyYet(p)); });
test("whoever has a head already is as they were, but for what only our own faces had", () => { const look = { head: "hazel", heads: { hazel: { eyes: "blue", shape: { noseLength: .4 } } }, hair: "bob" }, shape = { height: 170, age: 30 }; assert.deepEqual(headed("her", { id: "p", name: "Ana", shape, look }), { id: "p", name: "Ana", shape, look }); assert.deepEqual(headed("her", { shape: { ...shape, jaw: 1, noseOut: 1 }, look: { ...look, face: "sharp", beard: 0, marks: {} } }), { shape, look }); });
test("a look from before opens with the nearest head by family, age and skin, always the same one, with its own eyes and make-up", () => {
  for (const w of ["her", "him"]) for (const face of ["", "sharp", "deep", "bestFine", "whiteOval", "mideastPersian", "eastasianSoft", "africanLean"]) for (const skin of SKINS) for (const age of [24, 60]) {
    const was = { shape: { age, height: 175, noseLength: .5 }, look: { face, skin: skin.key, eyes: "grey", hair: "short", makeup: .5, wear: { top: "tee" } } }, now = headed(w, was, "Ana"), h = headOf(now), on = onOf(now), of = h.family;
    assert.equal(h.who, w); assert.deepEqual(now, headed(w, structuredClone(was), "Ana")); assert.deepEqual(headed(w, structuredClone(now), "Ana"), now); assert.ok([of, ...Object.keys(h.also ?? {})].some((f) => familiesWith(skin.key).includes(f)), `${skin.key} ${h.name}`); if (["white", "mideast", "eastasian", "african"].some((f) => face.startsWith(f) && familiesWith(skin.key).includes(f))) assert.ok([of, ...Object.keys(h.also ?? {})].some((f) => face.startsWith(f)), `${face} ${skin.key} ${h.name}`);
    assert.deepEqual([on.eyes, on.makeup, now.look.hair, now.look.wear, now.shape], ["grey", .5, "short", { top: "tee" }, { age, height: 175 }]); assert.ok([...h.skins, ...Object.values(h.also ?? {}).flat()].includes(on.skin)); if (age === 24) assert.ok(yearsOf(h) < 45); assert.ok(!("face" in now.look));
  }
  const blue = headed("her", { shape: {}, look: { skin: "#3355ff", eyes: "#ff0000" } }, "X"); assert.deepEqual([onOf(blue).skin, onOf(blue).eyes], ["#3355ff", "#ff0000"]); assert.ok(headOf(headed("him", { shape: { height: 170 }, look: {} })));
});
test("described anew, she keeps her head unless the words are of somebody quite different", () => { assert.ok(suitsHead("hazel", { skin: "fair", age: 30 }) && suitsHead("hazel", {}) && suitsHead("hazel", { skin: "#3355ff" })); assert.ok(!suitsHead("hazel", { skin: "ebony" }) && !suitsHead("hazel", { age: 60 }) && !suitsHead("man-62-white-1", { age: 25 }) && !suitsHead("", {})); });
