import test from "node:test";
import assert from "node:assert/strict";
import { placed } from "./layout.js";
import { settleFamily } from "./livingOn.js";
import { YOU, afterThem, childrenIn, familyOf as treeOf, isToYou, lineTo, otherFamilies, parentsIn, partnersIn, yearsSaid } from "./tree.js";

const card = (id, name, more) => ({ id, name, group: "friend", stage: "family", status: "active", ...more });
const familyOf = (now, date) => treeOf(now, date, "Rowan Marsh");
const world = {
  character: { born: "1997-03-19" },
  circle: { people: [
    card("a", "Martin Marsh", { title: "His father", born: "1963-06-11", status: "dead", died: "2015-10-02" }), card("b", "Lorraine Marsh", { title: "His mother", born: "1966-10-02", status: "dead" }),
    card("c", "Sian Marsh", { title: "His younger sister, a nurse", born: "2001-01-01", partner: "Owen Pike, her husband" }), card("d", "Grace Adeyemi", { stage: "wife", group: "people", born: "1999-02-02", stages: [{ stage: "wife", date: "2027-06-01" }] }),
    card("e", "Hana Sato", { stage: "ex", group: "people", stages: [{ stage: "girlfriend", date: "2018-01-01" }, { stage: "ex", date: "2024-01-01" }] }), card("f", "Petra Novak", { stage: "met", group: "people", parents: "Jan Novak, Eva Novak", partner: "Divorced, two kids" }),
    card("g", "Bea Marsh", { title: "His aunt" }), card("h", "Mr Penn", { stage: "known", group: "people", title: "Banker's son" }),
  ] },
  household: {
    children: [{ id: "1", name: "Elin Marsh", born: "2019-05-02", mother: "Hana Sato", life: { sex: "girl" }, together: [{ name: "Tomas Berg", born: "2016-01-01", since: "2042-03-03", own: true }] }, { id: "2", name: "Mateo Marsh", born: "2020-08-08", adopted: true }, { id: "3", name: "Daniel Marsh", born: "2028-09-09", mother: "Grace Adeyemi" }, { id: "4", name: "Joe Pine", born: "2020-01-01", mother: "Ann Pine", father: "Rob Pine" }],
    family: [{ id: "k", name: "Ada Berg", born: "2045-01-01", sex: "girl", parents: ["Elin Marsh", "Tomas Berg"] }],
    pregnancies: [{ id: "p", mother: "Grace Adeyemi", conceived: "2053-12-01", due: "2054-09-01" }],
  },
};
const tree = familyOf(world, "2054-01-01"), key = tree.key, names = (keys) => keys.map((one) => tree.people.get(one).name).sort();

test("who is whose, by the records and what stands on the cards", () => {
  assert.deepEqual(names(parentsIn(tree, YOU)), ["Lorraine Marsh", "Martin Marsh"]);
  assert.deepEqual(names(childrenIn(tree, YOU)), ["", "Daniel Marsh", "Elin Marsh", "Mateo Marsh"]);
  assert.deepEqual(names(childrenIn(tree, key("Martin Marsh"))), ["Rowan Marsh", "Sian Marsh"]);
  assert.deepEqual(names(parentsIn(tree, key("Joe Pine"))), ["Ann Pine", "Rob Pine"]);
  assert.deepEqual(partnersIn(tree, YOU).map((two) => [tree.people.get(two.with).name, two.how, two.since.slice(0, 4), two.until.slice(0, 4)]), [["Grace Adeyemi", "together", "2027", ""], ["Hana Sato", "apart", "2018", "2024"]]);
  const said = (name) => isToYou(tree, key(name));
  assert.deepEqual(["Elin Marsh", "Mateo Marsh", "Ada Berg", "Tomas Berg", "Sian Marsh", "Lorraine Marsh", "Grace Adeyemi", "Bea Marsh", "Petra Novak"].map(said), ["Your daughter", "Your adopted child", "Your granddaughter", "With Elin Marsh", "Your sister", "Your mother", "Your wife", "His aunt", ""]);
  assert.deepEqual(names(lineTo(tree, key("Ada Berg"))), ["Ada Berg", "Elin Marsh", "Rowan Marsh"]);
  assert.equal(key("Mr Penn"), "", "a banker's son is nobody's of his");
  assert.equal(key("Divorced"), "");
});
test("years are said as far as they are known", () => {
  const said = (name) => yearsSaid(tree.people.get(key(name)));
  assert.deepEqual(["Martin Marsh", "Lorraine Marsh", "Elin Marsh", "Bea Marsh"].map(said), ["1963 to 2015", "Passed away", "34", ""]);
  assert.equal(yearsSaid(familyOf({ ...world, character: { ...world.character, stopped: "2030-03-19" } }, "2166-01-01").people.get(YOU)), "33 · Doesn't age");
});
test("other people's families, as far as the game knows them", () => {
  assert.deepEqual(otherFamilies(tree).filter((one) => /Novak|Pine/.test(one.name)).map((one) => one.name), ["Ann Pine", "Eva Novak", "Jan Novak", "Joe Pine", "Petra Novak", "Rob Pine"]);
});
test("nobody comes after themselves, whatever two cards say", () => {
  const odd = familyOf({ character: {}, circle: { people: [card("a", "Ann Bell", { stage: "met", parents: "Bea Bell" }), card("b", "Bea Bell", { stage: "met", parents: "Ann Bell" })] } }, "2020-01-01");
  assert.equal(afterThem(odd, odd.key("Bea Bell")).size, 1);
});
const apart = ({ cards, upright }) => { const [wide, high] = upright ? [140, 170] : [214, 68]; for (const [index, a] of cards.entries()) for (const b of cards.slice(index + 1)) assert.ok(Math.abs(a.x - b.x) >= wide || Math.abs(a.y - b.y) >= high, `${a.key} ${b.key}`); };
test("a small family is drawn whole, a large one along one line, and nobody stands on anybody", () => {
  const small = placed(tree, YOU, { room: 1500 });
  assert.equal(small.upright, true); apart(small);
  assert.ok(small.cards.every((one) => one.x >= 70 && one.x <= 1500 - 70));
  const later = settleFamily(world, "2054-01-01", "2204-01-01", { player: "Rowan Marsh" }), big = familyOf(later, "2204-01-01"), first = key("Elin Marsh"), next = childrenIn(big, first)[0];
  for (const room of [320, 700, 1300]) {
    const line = placed(big, YOU, { room, open: [first, next] });
    assert.equal(line.upright, false); apart(line);
    assert.ok(line.cards.every((one) => one.x + (room < 214 ? 0 : 214) <= Math.max(room, 214)));
    for (const kid of childrenIn(big, next)) assert.ok(line.cards.some((one) => one.key === kid));
  }
  assert.equal(placed(big, YOU, { room: 1300 }).cards.find((one) => one.key === first).after, afterThem(big, first).size);
});

test("a son called as his dead grandfather was: two people, and the son lives", () => {
  const h = { ...world.household, children: [...world.household.children, { id: "m2", name: "Martin Marsh", born: "2030-07-21", mother: "Grace Adeyemi", life: { sex: "boy" } }] }, now = settleFamily({ ...world, household: h }, "2054-01-01", "2062-01-01", { player: "Rowan Marsh" }), both = familyOf(now, "2062-01-01");
  const father = parentsIn(both, YOU).find((one) => both.people.get(one).name === "Martin Marsh"), son = childrenIn(both, YOU).find((one) => both.people.get(one).name === "Martin Marsh");
  assert.ok(father && son && father !== son); assert.equal(both.people.get(father).dead, true); assert.equal(both.people.get(son).dead, false); assert.equal(isToYou(both, father), "Your father"); assert.equal(isToYou(both, son), "Your son");
  assert.deepEqual(partnersIn(both, father).map((two) => both.people.get(two.with).name), ["Lorraine Marsh"]); assert.equal(both.key(father), father); assert.equal(now.household.children.find((one) => one.id === "m2").died || "", "");
});
test("a friend who goes by his very name is somebody else, with a family of their own", () => {
  const friends = (born) => ({ character: { born: "1997-03-19" }, circle: { people: [card("a", "Martin Marsh", { title: "His father", born: "1963-06-11" }), card("p", "Robin Fox", { stage: "friend", born: "1960-03-12" }), card("q", "Rowan Marsh", { stage: "friend", born, parents: "Robin Fox" })] } });
  const both = familyOf(friends("1988-10-09"), "2016-01-01");
  assert.deepEqual(childrenIn(both, both.key("Robin Fox")), ["c:q"]); assert.deepEqual(names(parentsIn(both, YOU)), ["Martin Marsh"]); assert.equal(both.key("Rowan Marsh"), YOU);
  assert.deepEqual(otherFamilies(both).map(({ name }) => name), ["Robin Fox", "Rowan Marsh"]);
  assert.equal(familyOf(friends("1997-03-19"), "2016-01-01").people.has("c:q"), false, "a card of his own is him");
});
